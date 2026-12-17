# DB-SVC-003 — secure isolated order gate, 2026-12-17
Parent f02ee9396474eb88987952aecd154b168514d3f6. Existing 29 groups and original 41 model assertions not re-run. Added isolated SQLite snapshot adapter to original model; original model/router preserved. Local actual Node v22.16.0 and node:sqlite (experimental) using TCP loopback, child processes, temporary synthetic database; process exit 0. Final new-suite stdout:
S01 PASS missing/forged token and wrong password denied
S02 PASS authenticated roles, forged role and foreign origin denied
S03 PASS SQLite delivery bytes and hashed ticket stored, SHA256 23460aea9c84cfeb89d3d46fc80f756c047bb1f0c16480336e90f3fcc14b3d4a
S04 PASS actual process restart, state and file bytes retained, old session revoked
S05 PASS consumed ticket remains consumed after second restart; unique order ID
S06 PASS logout revocation and login attempt limit
S07 PASS runtime secrets absent in served assets, captured logs and SQLite; direct DB route denied
S08 PASS SQLite integrity, locked DB error sanitized, state recovered
PASS 8 new security/persistence groups; no prior suite rerun
Actual source Git blobs: persistent-model.cjs 0a298724385184495a3a06dc15ed27d2bb475ca7; secure-server.cjs 53a4dbaade59545c6b145b594efceaf069e03b5b; secure-e2e.cjs 9867b6fc9f31a1ed3cff17270251e058f11c02d6; original router d9fa6703e2957978ef4bf791c48eb4c6e1fcf37b. Reproduce with node services-workspace/integration/secure-e2e.cjs. Credentials randomly generated per run; no plaintext test credentials persisted or emitted. Delivery bytes in SQLite are synthetic Arabic text fixture, not customer uploads or original public ZIP; tested one order after two real process restarts and third recovery process, not host replacement. Temp DB deleted by test.
Scope and gaps: authenticated loopback test, not production identity provider; no production DB, TLS, persistent hosting volume, actual browser rendering or mobile test, session expiry timing test, independent security audit, production backup/restore, or private-preview connection. No private mobile URL provisioned. The previous private preview can test showcase only, not authenticated order flow. The temporary server is not accessible from owner's phone; do not instruct owner to enter personal credentials in preview. Login limit is process-local. Security test of generated secrets is scoped, not proof of absence of every vulnerability. No real orders, data, payment or deployment; no new cost. Stage remains 60% until physical mobile workflow and review/approval.
