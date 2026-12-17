# DB-SVC-003 — new integration checks, 2026-12-17
Parent 7b18dd1554822466fc82aef8ca3c529ca2d80f87. Source model 6ad999e4f31201a20c73cf55974d62a47a5caf90, blob 4a9a4e7bfe2f637132b3c7b2bcc0cd8f81f39721; unchanged. Website snapshot from bed738d921750f061ebc8244b1f404c6da665618, landing 0cd8329facba923f9535b871d93947a1779126e9, sample 6f911e9c636bcc1332a0f7ca5d0bf3859cfdf132, ZIP ee26b60c6f52bb1c8af725031681f765d3e04c36. ZIP fetched as base64 (57032 chars); tested original blob payload unchanged through router; not a browser download or ZIP content audit. No rerun of 41 model assertions or Excel.
Actual execution: JavaScript V8, direct in-process router invocation and actual browser client JS with DOM/Fetch doubles, using GitHub source fetched in same execution. 22 new check groups passed:
I01 actual landing links sample and isolated lab | PASS
I02 actual sample link resolves | PASS
I03 actual sample ZIP served unchanged with attachment | PASS
I04 local lab wiring and script | PASS
I05 unapproved routes are blocked | PASS
I06 missing lab identity denied | PASS
I07 malformed JSON and wrong media type denied | PASS
I08 body limit and unknown fields | PASS
I09 no payment or real order action through API | PASS
DB-SVC-002-A I10 API submit maps to correct model fixture | PASS
DB-SVC-002-A I11 API client isolation and early release denied | PASS
DB-SVC-002-A I12 API reviewer/worker workflow | PASS
DB-SVC-002-A I13 API ticket scoped and not cached | PASS
DB-SVC-002-A I14 actual fixture response bytes/filename and one-use | PASS
DB-SVC-002-B I10 API submit maps to correct model fixture | PASS
DB-SVC-002-B I11 API client isolation and early release denied | PASS
DB-SVC-002-B I12 API reviewer/worker workflow | PASS
DB-SVC-002-B I13 API ticket scoped and not cached | PASS
DB-SVC-002-B I14 actual fixture response bytes/filename and one-use | PASS
I15 actual client script submit and response rendering | PASS
I16 actual client script role actions and ticket | PASS
I17 actual client script denial and download callback | PASS
Limitations: server.cjs HTTP transport prepared but NOT_RUN; browser real rendering / click download / network / physical phone NOT_RUN. Original private ChatGPT Site source not available; tested snapshot of public showcase in local isolated route, not current live endpoint nor private preview. Roles are synthetic headers, not real login; in-memory model; no production auth, persistence, actual uploads, real orders or payment. Protected download tested for synthetic fixtures only; public sample ZIP deliberately public. Independent audit NOT_RUN. Stage remains owner 60%. Payment research only; no activation.
