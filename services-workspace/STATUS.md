# مركز المتابعة — DIGITAL BOX Services
- الفرع المنشور main عند 5413b88cf23b8034fc6a5beda4929d171fd37b0b؛ يُترك دون تغيير.
- DB-SVC-001: ميثاق الأدوار ومعاينة محلية خاصة أُعدّا؛ بانتظار الاختبار والتدقيق.
- DB-SVC-002: لا توجد خدمات معتمدة للعرض؛ تحقق من الأدلة السابقة قبل إعداد الأولى.
- DB-SVC-003: المصادقة والطلبات والمرفقات الخاصة غير منفذة في النموذج الجديد.
- DB-SVC-004: لا نشر تجاري أو دفع أو اعتماد حتى اجتياز المتطلبات.
- المنتجات القديمة وأصولها وFocus محفوظة؛ لا إعادة فتحها للبيع.
- المدقق: لم يصدر تقرير مستقل.

## تحديث التنظيم
- نجحت الاختبارات الساكنة السابقة للمعاينة في GitHub Actions run 49616559680؛ ليست اختبار متصفح أو تدقيقًا مستقلًا.
- تمت إضافة دور فريق مراجعة الإصدار منفصلًا عن التطوير والتدقيق.
- أولوية العمل التالية: تدقيق ومراجعة الواجهة التعريفية واختبارها على الجوال والحاسوب قبل نشرها التدريجي. لا إطلاق خدمات أو طلبات أو دفع.
- لم يصدر قرار DB-AUDITOR أو DB-REVIEW حتى الآن؛ النشر غير معتمد.

## تحسين واجهة الخدمات — مرشح مراجعة
- أُضيفت أقسام مقترحة معلّمة بوضوح بأنها غير متاحة للطلب، وأسئلة شائعة تفاعلية، وتخطيط متجاوب وتحسين المظهر الداكن.
- أُضيف اختبار Chromium بعروض 320 و390 و1280 بكسل مع لقطات فعلية عند نجاح الاختبار، وفحص عدم إرسال بيانات أو إظهار خدمات غير معتمدة.
- الاختبارات السابقة run 49625743532 ناجحة (ساكنة فقط)؛ اختبار المتصفح الجديد لم يصدر بعد.
- لا تغييرات في main أو Render أو قواعد البيانات أو الدفع. بانتظار الأدلة والتدقيق والمراجعة المستقلة.

## DB-SVC-001 — إصلاح بيئة الاختبار 2026-12-15
- الدليل: run 49626563693 / job 152835869709 على a7c82b3392a6c074d1af1f8e7ed113704305efaa. نجح الفحص الساكن، وفشل تثبيت Chromium لأن ubuntu-latest أصبح Ubuntu 26.04 غير مدعوم من Playwright 1.51.0. اختبار المتصفح لم ينفذ ولم تنتج لقطات.
- الإصلاح: تثبيت runner على ubuntu-24.04 واستخدام venv معزولة في RUNNER_TEMP؛ لم تتغير الواجهة أو الإنتاج أو قاعدة البيانات. بانتظار نتيجة CI الجديدة، ولا اعتماد مستقل أو نشر.

# DB-SVC-001 — تغيير طريقة الاختبار
- المصدر: commit 6d5f784799c3f53a060f584d5eb6474c0b6763e5، preview.html blob 38885a4b8dba4cd9c24a496bac409cac09c63b73.
- GitHub runs 49627798521 و49642438163: failure، واستعلام jobs عاد بمصفوفة فارغة في كليهما؛ السبب الجديد غير مثبت، ولا دليل على تنفيذ اختبار متصفح.
- تجربة محلية: Chromium 144.0.7559.96 موجود، لكن فتح الملف المحلي وعنوان الاختبار المحلي أعادا ERR_BLOCKED_BY_ADMINISTRATOR؛ توقفنا ولم نغيّر قيود البيئة.
- اختبار بديل منفذ فعليًا في Node: شُغّل السكربت الأصلي للواجهة على DOM محاكى، مع مطابقة الجزء من </style> إلى نهاية الملف مع المصدر (4999 bytes، FNV-1a c1ddf12e). نجح تبديل الوضع، الحفظ والاسترجاع، التعامل مع تعذر التخزين، ARIA، صفر خدمات وعدم وجود نماذج. ليس اختبارًا بصريًا أو تدقيقًا مستقلًا.
- خرج التنفيذ: PASS: actual inline script; theme toggle, stored preference reload, storage failure, ARIA state, zero services, no data form. DOM simulation, NOT browser/visual audit.
- أضيف test_ui_logic.cjs وفُصل الاختبار السريع دون تثبيت حزم عن اختبار المتصفح اليدوي عند توفر بيئة مناسبة. اختبار المتصفح يظل شرطًا للاعتماد ولا يُعتبر متجاوزًا أو ناجحًا.
- لم تعدّل الواجهة أو main أو قواعد البيانات أو Render أو الدفع. يمكن تطوير الخدمة الأولى والطلب المعزول بالتوازي التسلسلي مع انتظار دليل مرئي؛ لا تكرر محاولة CI بلا تشخيص جديد.

## DB-SVC-002-A — 2026-12-16
- المنفذ: عينة عربية أصلية قصيرة قبل/بعد وسجل 9 وحدات تعديل ومواصفة داخلية مقترحة، في services/DB-SVC-002-A/. لا نقل من مشروع آخر.
- فحص منفذ في JavaScript: تطابق الأرقام وعدد وحدات التعديل؛ نتيجة evidence.json. لا اعتماد لغوي مستقل ولا قياس زمن ولا اختبار 500 كلمة بعد. السعر والمدة مقترحان غير منشورين.
- المرجع الأب 985f930fffc4b396d26012209579fc6f7dcfb831؛ التغيير محصور في ملفات الخدمة ومركز المتابعة. CI الأخير 49658151438 فشل؛ لا إعادة تشغيل يدوي. الخطوة التالية عينة 500 كلمة وتوقيت موثق ثم التدقيق المستقل.

## DB-SVC-002-A — إغلاق تطابق سجل العينة الموسعة
- استيراد العينة الأصلية من فرع المراجعة داخل المستودع نفسه وتصحيح السجل 28 ليطابق النص حرفيًا. إعادة تطبيق 29 تعديلًا بالترتيب أعادت النص النهائي بالكامل، مع حفظ الأرقام. الدليل services/DB-SVC-002-A/replay-evidence.json. زمن إعادة التطبيق الآلي ليس زمن التدقيق البشري. لا اعتماد مستقل أو نشر. التالي: قياس تنفيذ جديد ونموذج طلب معزول.

## 2026-12-16 — DB-SVC-002-B
- قرار المالك: العينة العربية الأصلية للعرض فقط، main commit 10a3b0871a4e72853868b7cabfd48a561350d139؛ محاولة فتح رابط العرض لم تنجح عبر أداة الويب، لا إثبات للنشر الحي في هذه الجولة. لا إعادة تدقيق من الصفر.
- تنفيذ عينة مكتبية أصلية مصطنعة من خمسة صفوف، CSV فعلي وفحص المجاميع وإعادة القراءة (22 وحدة، 63.50). ملفات services/DB-SVC-002-B/. لم تختبر في Excel ولم تعتمد؛ يلزم اختبار 50 صفًا وقياس تنفيذ وتدقيق مستقل. السعر والمدة مقترحان فقط. الطلبات والدفع مغلقان. لا تعديل للإنتاج.

# DB-SVC-002-B — Excel closure attempt, 2026-12-16
Parent: 84280a34e8e27137e06e89f2c0a1a376eb202de2.
- Original 50-row Library workbook retrieved without modification, SHA256 dbdfc9de69dcda3d06ba9684bedfe46bc17a80262bdede6602b13be028adfd13; identical to XLSX inside original Library ZIP.
- New separate review copy delivered in chat: DigitalBox-50-rows-Excel-review.xlsx, SHA256 3413d718beaa5038d70af023b949de8ae49c1df6cf2308ee6381d2eb02eb390e. Added a table object DigitalBoxSample over B7:F57; total row 58 excluded. Original has no AutoFilter or table. Exported candidate contains table but no explicit AutoFilter XML; actual filter behavior remains unverified. Do not treat this as fixing the filter in Microsoft Excel.
- Actual local checks on original and candidate: ZIP CRC OK; 50 records identical, 50 unique IDs, 52 formulas identical, all 50 row amounts match independent Decimal calculation, 348 units, 4828.04; original validation ranges D8:D57 whole 0–10000 and E8:E57 decimal 0–100000 with stop errors preserved, frozen header preserved. Candidate visually rendered via artifact engine; not Microsoft Excel.
- BLOCKED: Linux execution environment, no Microsoft Excel application/connector available in this session. No real Excel open, sort, filter or save/reopen test. No physical phone test performed. Owner needs to execute Excel acceptance test on a separate copy or provide actual evidence from Excel. Select B7:F57 (exclude row 58); use Data > Filter if not displayed; sort by quantity with whole range, verify rows stay paired, filter quantity=0 (7 rows), clear filters, restore ID ascending, confirm D58=348 and F58=4828.04, save as another XLSX and reopen, recheck totals/formulas and invalid negative input rejection. Totals are SUM of all rows, not filtered subtotals. Service not accepted, price and duration still proposals.
- Render live deployment observed: bed738d921750f061ebc8244b1f404c6da665618 / dep-dch3uneq1p3s7382and0. Recorded as rollback reference; no deploy initiated. No production, database, payments or customer data changes.

# Launch target (owner schedule, CET)
16 Dec 20:30–22:30: spreadsheet gate (2h).
16 Dec 22:30–17 Dec 04:30: isolated integration (6h); 17 Dec 12:30–14:30: physical mobile E2E and review (2h).
17 Dec 14:30–19:30: payment sandbox and staging/rollback preparation (5h); 19:30–20:30: contingency (1h, 20% of payment/release work). Total 16h, 15h direct +1h contingency. Target 17 Dec 20:30 CET / 22:30 Yemen conditional; not approval. No real payments, orders or deploy without explicit approval and all gates. No increase from owner stage-count 40% until full spreadsheet gate closed.

## DB-SVC-002-B — إفادة المالك 2026-12-16
- إفادة مباشرة من المالك: فحص نسخة DigitalBox-50-rows-Excel-review.xlsx؛ نطاق B7:F57 يتضمن صف العناوين و50 صف بيانات، منها 7 بكميات صفرية؛ إعادة حساب مستقلة بحسب إفادته: 348 قطعة و4828.04. لم يعدّل الأصل.
- أكد المالك عدم توفر Microsoft Excel على الحاسوب المتصل؛ لم ينفذ الفرز والتصفية والحفظ وإعادة الفتح داخله. هذه إفادة المالك وليست اختبارًا منفذًا بواسطة المنفذ. بوابة Excel مفتوحة، نسبة المراحل 40%، لا اعتماد تجاري.
- المسار البديل المقترح: Excel for the web الرسمي المجاني بحساب Microsoft، على نسخة منفصلة من العينة المصطنعة فقط؛ اختبار توافق نسخة الويب لا يثبت توافق تطبيق سطح المكتب. لا رفع سحابي أو تغيير للإنتاج بواسطة المنفذ. لا إعادة حساب أو إنشاء العينة مرة أخرى. الطلبات والدفع مغلقان.

## DB-SVC-002-B — إغلاق بوابة Excel Web بقرار المالك 2026-12-16
- إفادة مباشرة من المالك في 16 ديسمبر: اختبر نسخة المراجعة المسلّمة داخل Microsoft Excel for the web؛ فرز عمود الكمية، تصفية الصفر أظهرت 7 من 50 صفًا، إلغاء التصفية، حفظ النسخة وإعادة فتحها مع بقاء الإجماليين 348 و4828.04. لم يغيّر الأصل.
- المالك اعتمد إغلاق مرحلة تنظيم الجداول على نطاق Excel Web ورفع مؤشر خطة الإطلاق من مرحلتين إلى 3 من 5 (60%). هذا القرار يحل محل حالة 40% وشرط تطبيق Excel المكتبي السابق لأغراض هذه المرحلة. الاختبار من إفادة المالك، لا اختبار نفذه المساعد؛ لم تُستلم النسخة المعاد حفظها في هذه الجولة. توافق Excel Desktop غير مثبت، ولا يدّعى في وصف الخدمة. لا يُدّعى تقرير مستقل إضافي أو اختبار لم يرد في الإفادة.
- المتبقي: تكامل الطلبات ورحلة الجوال المعزولة، اختيار بوابة الدفع واختبارها في sandbox، مراجعة السعر والمدة والشروط والأمان والأدلة المستقلة المطلوبة للنشر، ثم موافقة صريحة وإطلاق آمن. لا تفعيل للطلبات أو الدفع أو استقبال بيانات العملاء أو تعديل للإنتاج. لا إعادة بناء أو إعادة اختبار الجداول بلا عيب جديد مثبت. هذا السجل لا يساوي اعتماد إطلاق تجاري.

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

Payment decision file prepared for review only; no activation. Owner chooses provider and physical mobile test remains open.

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

# DB-SVC-003 recovery and private USB lab — 2026-12-17
Parent 9447d8503096ac538962c83a619654884a64f86e. Verified local source blobs equal committed secure-server 53a4dbaade59545c6b145b594efceaf069e03b5b, persistent-model 0a298724385184495a3a06dc15ed27d2bb475ca7, router d9fa6703e2957978ef4bf791c48eb4c6e1fcf37b. Actual Node 22.16.0 loopback TCP with node:sqlite. Executed new recovery-e2e.cjs only; prior 37 groups not rerun. Temporary synthetic DBs cleaned. Actual exit 0:
R01 PASS real session expires while server stays up; 200 then 401
R02 PASS online SQLite backup and logical state match SHA256 6a023bb4b56ad37e39c91df886ef729b21d3b6ae53ea432a1b4aee150d7a17de
R03 PASS separate restored database opens without original; owner state retained
R04 PASS concurrent restored download one winner; CSV SHA256 c6fd673a62e4c6634209f6f7b5ae6cf535d9fa25b603d19ac2c9e9e0d0874fb8
R05 PASS consumed restored ticket survives restart; original backup source unchanged
PASS 5 new groups; no previous suite invoked

Actual separate launcher smoke test: R06 PASS private launcher starts on loopback, generates temporary accounts, page HTTP 200; no credentials printed by test. Launcher stopped. USB/ADB and physical phone NOT_RUN/PENDING_HUMAN. Delivered ZIP SHA256 e1d98ca420b263f8fed203ec4293e213bb86481b19f6697b0daa04ebfdde633e; unzip integrity passed. Instructions PHONE-TEST-AR.txt. The package uses only loopback and requires existing Node/ADB on trusted PC. No public deployment or costs. Recovery is to separate SQLite file locally, not replacement of a hosted server, not production backup/restore. Independent audit and production identity/hosting remain open. Six new groups (five recovery + one launcher), 43 cumulative groups, no stage increase from 60%. No real orders/payment, no main changes. Owner's next human action is USB phone workflow, no credentials to be shared.

# DB-SVC-003 — secure UI gap closure, 2026-12-17
Parent cf67416fe53a19e96af7e723c8d41801188a34a5. Actual local Node v22.16.0, loopback HTTP server, SQLite, served client JS executed with vm and DOM doubles; no actual browser or phone. New suite only: ui-gate.cjs exit 0. Earlier 43 groups not rerun. Fixed readonly order field (manual recovery after reload), masked ticket field, token not echoed in status, clears ticket on successful download, blocks overlapping clicks, revokes prior presented session on switch including wrong login. No change to core model/router or production.
U01 PASS served UI source matches file; order editable; ticket masked
U02 PASS actual served JS blocks double-submit and disables controls during request
U03 PASS previous session revoked when switching accounts through actual JS
U04 PASS fresh DOM after reload can recover order by ID; ticket not shown in status
U05 PASS actual secured client download callback clears ticket after success
U06 PASS failed switch revokes prior session and UI clears auth
PASS 6 new secure UI groups; DOM/Fetch harness using real HTTP, NOT browser

Tested Git blobs: secure-server.cjs 27aa83047e93bbc1f87836f1dcceb037509e8dab; secure-client.js cc098c2e240afba834611e25dfe54ec20d913b97; ui-gate.cjs 4bbd824f3370bf8a861723d2933a65ca48fe6ca6; ui-output.txt 04659badae71e46f31145b1c900fe33475a9aa42. Reproduce: node services-workspace/integration/ui-gate.cjs. USB lab v2 ZIP SHA256 dbc6de5d3da41f1cd19414a50fc9adf33eb4c62db9455e98ed6ad6217ef26a53, ZIP integrity passed. New package launcher on owner PC and physical USB/ADB/browser remain PENDING_HUMAN. The v1 ZIP is superseded. No real credentials, real orders, payment or hosting changes. Lost download token after reload still requires recovery design before commercial launch; no recovery claimed here. UI test double is not a visual or browser test; overlapping request protection is client-side only, not server idempotency. 49 cumulative groups, 60% owner stage metric. Independent audit, production identity/hosting and approval still open.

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

## 2026-12-17 — hosting and independent audit handoff
Read-only Render metadata checked; current live main unchanged. Free web service cannot persist local SQLite; existing free test Postgres expires 2027-01-13 11:51:48 UTC, read-only external query blocked by empty IP allowlist. Hosting gate BLOCKED_HOSTING, no allowlist/config/db changes. V4 delivered ZIP 6/6 member Git blob hashes matched frozen candidate 0130f3f318498ca3022c932ffa969a4ea5d0afd2; no new functional suites run, cumulative historical count 64. Handoff prepared, independent audit and physical phone PENDING_HUMAN, production hosting/identity NOT_RUN. No production edits or cost. Owner metric stays 60%. See evidence/DB-SVC-003-hosting-review-2026-12-17.md and DB-SVC-003-AUDIT-HANDOFF.md.