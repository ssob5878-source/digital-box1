# DB-SVC-003 — authenticated submission idempotency, 2026-12-17
Parent c655850df69ccbb7c7d14417b9c8e7836f935c48. Actual Node v22.16.0 and node:sqlite experimental, real loopback HTTP with temporary SQLite and synthetic accounts. Ran only idempotency-gate.cjs; exit 0. Previous 56 groups not rerun. Source files matched prior committed blobs. Mandatory UUIDv4 Idempotency-Key for authenticated submit; server records actor/key, payload fingerprint, initial receipt in same transaction as order. Same intent retries replay receipt; altered payload conflict; another actor cannot replay first actor's receipt. Client retains key on lost response, clears on acknowledged success; after reload key must be manually retained and reentered with same service/account.
D01 PASS missing/malformed key, staff and anonymous requests rejected without writes
D02 PASS concurrent identical submissions produce one stored order and one receipt
D03 PASS changed payload conflicts; reordered equivalent fields replay same receipt
D04 PASS same request key scoped independently to authenticated owner
D05 PASS receipt and idempotency survive SQLite process restart
D06 PASS invalid submission leaves no reserved key; corrected request can commit
D07 PASS served JS retains request key after lost response and reuses receipt; DOM harness, not browser
D08 PASS new intentional submission after success uses fresh key
PASS 8 new groups; no previous suite invoked

Clarification: D05 stops/restarts HTTP server and closes/reopens SQLite in the same Node process; not a new process or hosting replacement. D07 simulates response loss after actual HTTP commit via DOM harness; no real browser or network outage. Original model and router unchanged. Existing prior test scripts are historical at their commits; secure submit now requires header and old harnesses would need adaptation before rerunning against this revision. No assertion of full regression on this revision.
Tested Git blobs: secure-server.cjs 75ecac1e664147e5424939741a667158ab097df3; secure-client.js d289c06bd723fbba3adcdd32871a7c7ecae9edcd; idempotency-gate.cjs dfca5e1988da2e6b27d356a9eddd5c4c64c4bda3; idempotency-output.txt 66c488f7b15f817a06e66d36cf284db8082c8f84. Reproduce: node services-workspace/integration/idempotency-gate.cjs.
USB lab V4 ZIP SHA256 1628d6c582cfaf6a38f3b6688f9ea61ee627feb67fb3cdd715d470dc5bc77611, archive integrity passed; supersedes V3. No physical phone/actual browser, production identity, independent audit, hosting volume or TLS verification. PENDING_HUMAN phone test. No production edits, deployment, real orders, payments, customer data or new costs. 64 cumulative historical groups, owner metric remains 60%. Next: review remaining deployment/hosting constraints and independent acceptance.
