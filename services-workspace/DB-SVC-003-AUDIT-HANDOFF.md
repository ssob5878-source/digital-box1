# DB-SVC-003 — independent audit handoff (NOT AN APPROVAL)
Frozen executable candidate: 0130f3f318498ca3022c932ffa969a4ea5d0afd2. Scope: isolated Node order lab; not production or actual private preview. No publication, real orders, real payments, ads, or added cost.
## Evidence index (historical, not a full latest-revision regression)
| Groups | Commit | Evidence |
|---|---|---|
| 22+7 | f02ee9396474eb88987952aecd154b168514d3f6 | DB-SVC-003-integration-2026-12-17.md; DB-SVC-003-http-transport-2026-12-17.md |
| 8 | 9447d8503096ac538962c83a619654884a64f86e | DB-SVC-003-secure-persistence-2026-12-17.md |
| 6 | cf67416fe53a19e96af7e723c8d41801188a34a5 | DB-SVC-003-recovery-2026-12-17.md |
| 6 | 7baab3da70f2dcc6d992c9dccb34048c89384403 | DB-SVC-003-ui-gate-2026-12-17.md |
| 7 | c655850df69ccbb7c7d14417b9c8e7836f935c48 | DB-SVC-003-ticket-recovery-2026-12-17.md |
| 8 | 0130f3f318498ca3022c932ffa969a4ea5d0afd2 | DB-SVC-003-idempotency-2026-12-17.md |
64 historical groups; prior suites not rerun by builder. Review raw outputs and exact commits; do not count old harnesses as current-version regressions: submit now requires Idempotency-Key and UI has new field. Local fixture auth is not commercial identity. Independent auditor must decide what targeted tests are needed given changed code; no automatic independent approval.
## New artifact identity verification
Container read actual owner-delivered DigitalBox-private-USB-lab-v4.zip; SHA256 1628d6c582cfaf6a38f3b6688f9ea61ee627feb67fb3cdd715d470dc5bc77611; computed Git blob SHA-1 from all six extracted members and compared to frozen repo tree, all six equal:
secure-server.cjs 75ecac1e664147e5424939741a667158ab097df3 MATCH
secure-client.js d289c06bd723fbba3adcdd32871a7c7ecae9edcd MATCH
persistent-model.cjs c5ee9b8251218bbec07d677404923ed0b3c0270c MATCH
router.cjs 23e6e21b36742403848f434ff8d0194afde60fa1 MATCH
phone-lab.cjs 0425cc96da8dc3116ef7d61a9cd86e724f7ae843 MATCH
PHONE-TEST-AR.txt 416a9491be17dba1df560e5ecd52d3252a6cd716 MATCH
No source changes to V4 in this round; no need to regenerate the ZIP. Actual phone test remains PENDING_HUMAN. Follow PHONE-TEST-AR.txt and report outcomes only, no credentials.
## Mandatory independent decision fields
- Auditor identity/reviewer (separate from builder): PENDING_HUMAN
- Candidate commit reviewed: blank until independent report
- Security / least privilege / identity / delivery / data retention / backup and restore / idempotency / interrupted transfer: PENDING_HUMAN; note remaining gaps and actual evidence, not assumptions.
- Mobile real device (USB only): PENDING_HUMAN.
- Hosting: BLOCKED_HOSTING; see DB-SVC-003-hosting-review-2026-12-17.md. Production persistence/TLS NOT_RUN. Do not open IP allowlist or pay for hosting automatically.
- Release gate: NOT APPROVED. Owner stage 60%; 80% only when actual required gates pass and owner accepts; no approval of payment or launch.
Independent reviewer prompt: inspect frozen candidate and cited historical commits, verify actual code and output rather than accepting cumulative count, report findings by severity and exact file/line, explicitly distinguish NOT_RUN from PASS, issue ACCEPT/REJECT with evidence and remaining limitations. No edits, publishing, credentials, payment or real data. Report is not signed by builder.
