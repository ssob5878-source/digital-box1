# DB-SVC-003 — actual Node HTTP transport, 2026-12-17
Follow-up to 1ef618099afa826927c36583e18768e01aae6f1c. Node v22.16.0, loopback TCP in container. Copied source Git blob hashes matched repository exactly: router.cjs d9fa6703e2957978ef4bf791c48eb4c6e1fcf37b; server.cjs 11ffacd9c583b10ce45531051d323060f37a3cb7; model.cjs 4a9a4e7bfe2f637132b3c7b2bcc0cd8f81f39721. Test file local Git blob b43073263ae18fc9a941ef602b1591a6257022ae. No model selftest rerun. Static assets in this container were transport-only stand-ins; original ZIP and HTML route mapping had already been checked separately against fetched GitHub blobs. Therefore original ZIP over actual TCP remains NOT_RUN; binary transport verified with independent synthetic ZIP. Actual model (not model double) used for final HTTP lifecycle tests. Exit code 0.
H01 PASS real TCP loopback only
H02 PASS binary attachment bytes SHA256 e82bbab2b58691274ebe013ea4710c79773ddf575374c0365242e76b0ec5f813 (synthetic transport ZIP)
H03 PASS foreign Origin 403
H04 PASS HTTP JSON actual model flags false
H05 PASS 2200-byte UTF-8 limit 413
H06 DB-SVC-002-A PASS complete HTTP lifecycle, owner bytes, other client and reuse denied
H06 DB-SVC-002-B PASS complete HTTP lifecycle, owner bytes, other client and reuse denied
7 HTTP check groups plus previous 22 in-process groups = 29 new groups, not 29 independent full release tests. Server HTTP transport now tested within stated scope, superseding NOT_RUN in earlier evidence. Browser real/phone NOT_RUN; production authentication and database persistence NOT_RUN, independent audit and private preview source integration NOT_RUN. No real data, payment, deployment or cost. Reproduce from repository integration directory using node http-e2e.cjs; it will use the checked-in actual sample ZIP, which was not used for the local transport run. 
