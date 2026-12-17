# DB-SVC-003 recovery and private USB lab — 2026-12-17
Parent 9447d8503096ac538962c83a619654884a64f86e. Verified local source blobs equal committed secure-server 53a4dbaade59545c6b145b594efceaf069e03b5b, persistent-model 0a298724385184495a3a06dc15ed27d2bb475ca7, router d9fa6703e2957978ef4bf791c48eb4c6e1fcf37b. Actual Node 22.16.0 loopback TCP with node:sqlite. Executed new recovery-e2e.cjs only; prior 37 groups not rerun. Temporary synthetic DBs cleaned. Actual exit 0:
R01 PASS real session expires while server stays up; 200 then 401
R02 PASS online SQLite backup and logical state match SHA256 6a023bb4b56ad37e39c91df886ef729b21d3b6ae53ea432a1b4aee150d7a17de
R03 PASS separate restored database opens without original; owner state retained
R04 PASS concurrent restored download one winner; CSV SHA256 c6fd673a62e4c6634209f6f7b5ae6cf535d9fa25b603d19ac2c9e9e0d0874fb8
R05 PASS consumed restored ticket survives restart; original backup source unchanged
PASS 5 new groups; no previous suite invoked

Actual separate launcher smoke test: R06 PASS private launcher starts on loopback, generates temporary accounts, page HTTP 200; no credentials printed by test. Launcher stopped. USB/ADB and physical phone NOT_RUN/PENDING_HUMAN. Delivered ZIP SHA256 e1d98ca420b263f8fed203ec4293e213bb86481b19f6697b0daa04ebfdde633e; unzip integrity passed. Instructions PHONE-TEST-AR.txt. The package uses only loopback and requires existing Node/ADB on trusted PC. No public deployment or costs. Recovery is to separate SQLite file locally, not replacement of a hosted server, not production backup/restore. Independent audit and production identity/hosting remain open. Six new groups (five recovery + one launcher), 43 cumulative groups, no stage increase from 60%. No real orders/payment, no main changes. Owner's next human action is USB phone workflow, no credentials to be shared.
