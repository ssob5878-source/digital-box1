# DIGITAL BOX — AQUA CLOUD RC6 | Local staging

نسخة مستقلة من الواجهة السحابية المعتمدة. ليست إطلاقًا تجاريًا. لا توجد بوابة دفع حقيقية أو رسوم أو نشر عام. لا ترفع هذه الحزمة كاملة على استضافة ثابتة: تحتوي على المنتجات الخاصة.

## تشغيل المتجر واختباره
Python 3.10+ (يفضل 3.13، الإصدار المستخدم في الاختبار). الخادم لا يحتاج إلى مكتبات خارجية. فك الضغط وافتح الطرفية في مجلد المشروع، ثم نفّذ `python start.py`. افتح `http://127.0.0.1:8080/` من متصفح الكمبيوتر نفسه. لا تفتح index.html كملف إذا كنت تريد اختبار الطلبات.

1. سجّل حساب اختبار من «حسابي» ببريد غير حقيقي مثل owner@example.test وكلمة مرور 12 حرفًا أو أكثر.
2. تصفح منتجًا، أضفه للسلة، واستخدم الكوبون التجريبي AQUATEST10 اختياريًا. أنشئ طلب اختبار.
3. افتح `http://127.0.0.1:8080/#admin` في المتصفح، وأدخل المفتاح المؤقت المطبوع في الطرفية. أكّد الدفع التجريبي (ليس تحصيلًا ماليًا).
4. ارجع إلى حسابي؛ أنشئ رابط تنزيل؛ افتح الرابط وحمّل ZIP.
5. إعادة إصدار الرابط تلغي السابق، صلاحية كل رابط ساعة وثلاث تنزيلات، أقصى عدد إصدارات 3 لكل منتج في الطلب. إلغاء الطلب المؤكد يوقف التحميل.
6. بيانات الاختبار تحفظ في data/staging.sqlite3. إغلاق الخادم لا يحذفها. لا تستخدم بيانات شخصية حقيقية. لا تشارك مفتاح الإدارة.

## الملفات
- public/: الواجهة الحالية والكتالوج و48 معاينة عامة والهدية المجانية.
- server/app.py: خادم Python + SQLite، حسابات وجلسات وطلبات وروابط تنزيل، تأكيد اختبار يدوي، سجل تدقيق.
- database/schema.sql: جداول المنتجات والعملاء والجلسات والطلبات والبنود والمنح وسجل التدقيق.
- digital-products/: 12 مجلدًا، ملفات فعلية ومصادر وتوثيق وترخيص وmetadata ومعاينات وZIP وبصمة SHA-256. لا يقدم الخادم هذا المسار مباشرة.
- scripts/build_products.py: مولد المنتجات؛ يحتاج artifact_tool للجداول. scripts/add_preview_images.py: يحتاج Playwright وChromium. scripts/connect_ui.py: ربط الواجهة من نسخة الأصل المحفوظة في reports/original-index.html.
- tests/test_flow.py: اختبار HTTP حقيقي كامل محليًا. `python tests/test_flow.py`.
- tests/test_ui_isolated.py: اختبار واجهة معزولة يتطلب Playwright وChromium. اختبارات الشبكة المباشرة عبر Chromium محجوبة في بيئة العمل؛ tests/test_browser.py محاولة موثقة لم تنجح بسبب سياسة البيئة.
- reports/: نتائج الاختبار وصور الواجهة والأدوات.

## حدود الإصدار
لا يُستخدم الخادم التعليمي المحلي في الإنتاج قبل استبدال/تحصين طبقات الهوية والإدارة والتخزين، تفعيل HTTPS، حماية أسرار، عزل الاختبار عن الإنتاج، اختبار أمني مستقل، تحديد الضرائب/سياسات المستهلك، والتحقق من مزود تحصيل وسحب مناسب لليمن. لا Stripe/PayPal أو حساب بنك مفترض. لا فواتير PDF أو بريد فعلي أو Webhooks أو استرداد مالي. إعادة الإصدار من حساب العميل وليست إعادة إرسال بريد. الترخيص ملف شروط لا مفتاح DRM. الإدارة الحالية للطلبات فقط؛ لا إدارة كتالوج/تقييمات/تقارير متكاملة. لا تقييمات أو الأكثر مبيعًا مختلقة. noindex يحمي من الفهرسة وليس آلية وصول؛ يجب إبقاء نسخة الاختبار خاصة. لا توجد ضمانات بأن كل الصيغ تعمل في جميع تطبيقات الطرف الثالث. الأسعار مقترحة للاختبار وليست أسعارًا معتمدة. محتويات المنتجات تحتاج مراجعة المالك قبل البيع.

## خطة الانتقال للإنتاج
مستودع خاص مستقل، قاعدة PostgreSQL ومخزن ملفات خاص مع وصول محدود، مصادقة إنتاجية ومراجعة الصلاحيات، مزود دفع مع Webhooks موقعة ومتحقق من المبلغ والعملة ومفاتيح idempotency، فواتير وإشعارات بريد مع إعادة المحاولة، سياسة ضريبة/استرداد، سجل مراقبة ونسخ احتياطي، ثم اختبار شراء تجريبي كامل وشراء حقيقي مصرح به. لا تستخدم مشاريع إرث حضرموت أو أدواتك.

## تحديث RC4
واجهة أكثر اختصارًا، نقل المجانيات بعد الكتالوج، أغلفة تعرض لقطات حقيقية، حفظ المفضلة والوضع، وسلة معاينة عامة بلا API. اختبارات الواجهة معزولة في Chromium عبر تضمين الأصول ومحاكاة localStorage، واختبار HTTP للخادم منفصل. لم يُنشر التحديث على Netlify. لا تغيير في ملفات المنتجات أو الخادم.

## تحديث RC5 — مراجعة المنتجات
تم تحديث المنتجات الاثني عشر إلى 1.1.0. راجع reports/RC5-QA.md والاختبارات rc5*. الحزمة الخاصة وحدها تحتوي الملفات الكاملة؛ الحزمة العامة منفصلة. لا تشغل المولد القديم build_products.py لإعادة البناء لأنه يعيد إنشاء النسخة الأولى للمنتجات. سكربتات rc5 توثق تحديثات المحتوى غير الجدولي؛ ملفات XLSX المعدلة محفوظة فعليًا، وقد عدلت عبر artifact_tool. حالة البيع لا تزال اختبارًا فقط.

## RC6 — hardening and continuity
- Runs only in local test mode on loopback with matching HTTP origin. Production startup intentionally refuses until a real integration is ready. Never expose this staging server through a tunnel or reverse proxy.
- Admin summary, account-scoped test receipts (JSON, not invoices), checkout retry keys for repeated identical requests in the same page session, /healthz, and private consistent SQLite backups.
- Run `python tests/test_flow.py` and `python tests/test_rc6.py`.
- With a staging database present, use `python scripts/backup_database.py data/staging.sqlite3 backups/staging-YYYYMMDD.sqlite`. Keep backups private. Restore only into a separate stopped staging environment; never overwrite a live database.
- Public Netlify RC5 remains unchanged. No need to deploy a new public preview for server-only changes.
- Private GitHub repository `ssob5878-source/digital-box1` initialized with a README only; complete code/archive not synced. No production Supabase or Render service configured.
