import {cp, mkdtemp, readFile, rm, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {build} from 'vite';
import pluginReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {entries,copyright} from './offers-adapter.mjs';

const root=fileURLToPath(new URL('.',import.meta.url));
const stage=await mkdtemp(join(root,'.compile-'));
const out=resolve(process.argv[2]||join(root,'generated'));
const text=(file)=>readFile(file,'utf8');
function replaceOne(s,a,b) {
  if(s.split(a).length!==2)throw Error('Unexpected source near '+a.slice(0,90));
  return s.replace(a,b);
}
async function adapt(path, map){
  const f=join(stage,path);
  await writeFile(f,map(await text(f)));
}
try {
  await cp(join(root,'src'),join(stage,'src'),{recursive:true});
  await cp(join(root,'index.html'),join(stage,'index.html'));
  // Keep the original source byte-for-byte. Apply storefront adjustments in the temporary build copy.
  const catalog=JSON.parse(await text(join(root,'../public/catalog.json')));
  await adapt('src/data/catalog.ts', s=>{
    s=replaceOne(s,'export interface DigitalProduct {','export interface DigitalProduct {\n  driveFileKey?: string;\n  previewOnly?: boolean;');
    s=replaceOne(s,'export const DIGITAL_PRODUCTS: DigitalProduct[]','const ORIGINAL_PRODUCTS: DigitalProduct[]');
    s=replaceOne(s,'export const DIGITAL_SERVICES: DigitalService[]','const ORIGINAL_SERVICES: DigitalService[]');
    // Search labels and all order messages read these same approved values.
    return s+'\nexport const DIGITAL_PRODUCTS: DigitalProduct[] = [\n'+entries(catalog)+
      '\n];\nexport const DIGITAL_SERVICES = ORIGINAL_SERVICES.map(s=>({...s,startingPriceLabel:"عرض سعر يدوي",startingPriceValue:0,currency:"SAR"}));'+
      '\nconst guideSample = ORIGINAL_PRODUCTS.find(p=>p.sampleChapters?.length);\n'+
      'if (!guideSample) throw Error("Original commerce guide sample is missing");\n'+
      'export const FLAGSHIP_SAMPLE: DigitalProduct = {...guideSample,title:"عينة مجانية من دليل التجارة الرقمية",previewOnly:true};\n'+
      'const guideOrder = ORIGINAL_PRODUCTS.find(p=>p.id==="dcp-final-package-v3");\n'+
      'if (!guideOrder) throw Error("Original commerce guide is missing");\n'+
      'export const FLAGSHIP_GUIDE_ORDER: Pick<DigitalProduct,"id"|"code"|"title"|"priceLabel"|"priceNote"|"paymentMethods"> = {id:guideOrder.id,code:guideOrder.code,title:guideOrder.title,priceLabel:"يُحدَّد السعر يدويًا عبر واتساب"};\n';
  });
  await adapt('src/App.tsx',s=>{
    s=replaceOne(s,'  DIGITAL_PRODUCTS,','  DIGITAL_PRODUCTS,\n  FLAGSHIP_SAMPLE,\n  FLAGSHIP_GUIDE_ORDER,');
    s=replaceOne(s,"            if (flagshipProduct) openOrderForProduct(flagshipProduct);\n            else openGeneralOrder();","            setOrderSelection({ type: 'product', id: FLAGSHIP_GUIDE_ORDER.id });\n            setOrderOpen(true);");
    s=replaceOne(s,'if (flagshipProduct) setSampleProduct(flagshipProduct);','if (flagshipProduct) setSampleProduct(FLAGSHIP_SAMPLE);');
    return s;
  });
  await adapt('src/components/QuickOrderModal.tsx',s=>{
    s=replaceOne(s,"  DIGITAL_PRODUCTS,","  DIGITAL_PRODUCTS,\n  FLAGSHIP_GUIDE_ORDER,");
    s=replaceOne(s,"export interface OrderSelection {","const SAUDI_BANK_TRANSFER = {\n  id: 'saudi-bank-local' as const,\n  name: 'تحويل بنكي سعودي محلي (تأكيد يدوي عبر واتساب)',\n  note: 'تُنسّق طريقة التحويل عبر واتساب، ويُؤكَّد السداد يدويًا قبل التسليم.',\n};\nconst ORDER_COLLECTION_METHODS = [...COLLECTION_METHODS, SAUDI_BANK_TRANSFER];\n\nexport interface OrderSelection {");
    s=replaceOne(s,"useState<CollectionMethodId>(","useState<CollectionMethodId | typeof SAUDI_BANK_TRANSFER.id>(");
    s=replaceOne(s,"  const selectedItem = useMemo(() => {","  const guideRequested = initialSelection?.type === 'product' && initialSelection.id === FLAGSHIP_GUIDE_ORDER.id;\n  const giftRequested = initialSelection?.type === 'product' && initialSelection.id === 'focus';\n  const orderProducts = useMemo(() => {\n    const catalog = DIGITAL_PRODUCTS.filter(p => p.id !== 'focus' || giftRequested);\n    return guideRequested ? [...catalog, FLAGSHIP_GUIDE_ORDER] : catalog;\n  }, [guideRequested, giftRequested]);\n\n  const selectedItem = useMemo(() => {");
    s=replaceOne(s,"DIGITAL_PRODUCTS.find((p) => p.id === selectedId) ?? DIGITAL_PRODUCTS[0]","orderProducts.find((p) => p.id === selectedId) ?? orderProducts[0]");
    s=replaceOne(s,"  }, [itemType, selectedId]);","  }, [itemType, orderProducts, selectedId]);");
    s=replaceOne(s,"(typeof DIGITAL_PRODUCTS)[number] | undefined","(typeof orderProducts)[number] | undefined");
    s=replaceOne(s,"(typeof DIGITAL_PRODUCTS)[number];","(typeof orderProducts)[number];");
    s=replaceOne(s,"return COLLECTION_METHODS.filter((m) =>\n          prod.paymentMethods?.includes(m.name)","return ORDER_COLLECTION_METHODS.filter((m) =>\n          m.id === SAUDI_BANK_TRANSFER.id || prod.paymentMethods?.includes(m.name)");
    s=replaceOne(s,"return COLLECTION_METHODS;","return ORDER_COLLECTION_METHODS;");
    s=replaceOne(s,"? DIGITAL_PRODUCTS.map((p) => (","? orderProducts.map((p) => (");
    s=replaceOne(s,"{p.title} — {p.priceLabel}","{p.id === 'focus' ? " + JSON.stringify('لوحة الإنتاجية (هدية مجانية مع أي طلب)') + " : p.title + ' — ' + p.priceLabel}");
    s=replaceOne(s,"{/* Step 2: 5 Collection Methods ONLY */}\n          <div>","{/* Step 2: Manual collection methods */}\n          {!isServiceQuote && !isGift && <div>");
    s=replaceOne(s,"          </div>\n\n          {/* Step 3: Optional Customer Name & Notes */}","          </div>}\n\n          {/* Step 3: Optional Customer Name & Notes */}");
    s=replaceOne(s,"  buildWhatsAppOrderMessage,","  buildDirectWhatsAppUrl,\n  buildWhatsAppOrderMessage,");
    s=replaceOne(s,"  const whatsappUrl = buildWhatsAppOrderUrl(payload);\n  const formattedPreview = buildWhatsAppOrderMessage(payload);","  const isServiceQuote = payload.itemType === 'خدمة رقمية' && payload.priceLabel === 'عرض سعر يدوي';\n  const isGift = itemType === 'product' && selectedItem?.id === 'focus';\n  const formattedPreview = isServiceQuote\n    ? [\n        'طلب عرض سعر',\n        `الخدمة: ${payload.itemName}`,\n        'سعر استرشادي يبدأ من 250 ر.س حسب النطاق',\n        'يرجى إرسال وصف مختصر للمشروع، ورقم واتساب النشاط، والمحتوى المتوفر.',\n        ...(payload.customerName?.trim() ? [`الاسم: ${payload.customerName.trim()}`] : []),\n        ...(payload.notes?.trim() ? [`ملاحظات إضافية: ${payload.notes.trim()}`] : []),\n      ].join('\\n')\n    : isGift\n      ? [\n          'استفسار عن لوحة الإنتاجية (هدية مجانية مع أي طلب)',\n          'تُسلَّم مع أي طلب مؤكد، وليست للبيع منفردة.',\n          ...(payload.customerName?.trim() ? [\`الاسم: \${payload.customerName.trim()}\`] : []),\n          ...(payload.notes?.trim() ? [\`ملاحظات إضافية: \${payload.notes.trim()}\`] : []),\n        ].join('\\n')\n      : buildWhatsAppOrderMessage(payload);\n  const whatsappUrl = isServiceQuote || isGift ? buildDirectWhatsAppUrl(formattedPreview) : buildWhatsAppOrderUrl(payload);");
    s=replaceOne(s,"طلب مباشر وتنسيق تحصيل عبر واتساب","{isServiceQuote ? 'طلب عرض سعر عبر واتساب' : isGift ? 'هدية مجانية مع أي طلب مؤكد' : 'طلب مباشر وتنسيق تحصيل عبر واتساب'}");
    s=replaceOne(s,"{itemType === 'product'\n                  ? 'سياسة المنتجات الرقمية:", "{isGift ? 'تُسلَّم لوحة الإنتاجية مع أي طلب مؤكد، وليست للبيع منفردة.' : itemType === 'product'\n                  ? 'سياسة المنتجات الرقمية:");
    s=replaceOne(s,"الإجمالي / السعر المعلن","{isServiceQuote ? 'عرض سعر يدوي' : isGift ? 'هدية' : 'الإجمالي / السعر المعلن'}");
    s=replaceOne(s,"{payload.priceLabel}","{isServiceQuote ? 'سعر استرشادي يبدأ من 250 ر.س حسب النطاق' : isGift ? 'هدية مجانية مع أي طلب' : payload.priceLabel}");
    return replaceOne(s,"<span>تأكيد وإرسال عبر واتساب</span>","<span>{isServiceQuote ? 'إرسال طلب عرض سعر عبر واتساب' : isGift ? 'استفسر عن الهدية عبر واتساب' : 'تأكيد وإرسال عبر واتساب'}</span>");
  });
  await adapt('src/components/ServicesSection.tsx',s=>
    replaceOne(s,'{service.startingPriceLabel}',"{service.startingPriceLabel === 'عرض سعر يدوي' ? 'سعر استرشادي يبدأ من 250 ر.س حسب النطاق' : service.startingPriceLabel}"));
  await adapt('src/components/ServiceDetailsModal.tsx',s=>{
    s=replaceOne(s,'{service.startingPriceLabel}',"{service.startingPriceLabel === 'عرض سعر يدوي' ? 'سعر استرشادي يبدأ من 250 ر.س حسب النطاق' : service.startingPriceLabel}");
    return replaceOne(s,"          {/* Deliverables */}","          {service.id === 'srv-landing-page' && (\n            <p className=\"text-xs leading-relaxed text-[#A19D94]\">\n              تبدأ مدة التنفيذ بعد اعتماد عرض السعر وتأكيد التحويل واستلام الشعار والصور والبيانات الأساسية.\n            </p>\n          )}\n\n          {/* Deliverables */}");
  });
  await adapt('src/components/HowToOrderSection.tsx',s=>{
    s=replaceOne(s,"              والاستلام مباشرة معك عبر المحادثة الرسمية.\n            </p>",
      "              والاستلام مباشرة معك عبر المحادثة الرسمية.\n            </p>\n            <p className=\"mt-2 text-sm sm:text-base leading-relaxed text-[#A19D94]\">\n              لطلبات السعودية: استخدم زر «تواصل واتساب» لتنسيق طلبك. السداد بتحويل بنكي سعودي محلي، وتُسلَّم الملفات بعد تأكيد التحويل يدويًا.\n            </p>");
    return replaceOne(s,'وسائل التحصيل المعتمدة (5 وسائل)','وسائل التحصيل داخل اليمن (5 وسائل)');
  });
  await adapt('src/components/ProductsSection.tsx',s=>
    replaceOne(s,'ابحث بالاسم أو الرمز (مثل DIGITAL COMMERCE PRO)...','ابحث باسم الحزمة'));
  await adapt('src/components/SampleReaderModal.tsx',s=>{
    s=replaceOne(s,"معاينة العينة المجانية · {product.code}","معاينة العينة المجانية{product.previewOnly ? '' : ` · ${product.code}`}");
    s=replaceOne(s,"هذه عينة تعريفية من الفصلين الأول والثاني ضمن حزمة {product.packageRoot}",
      "هذه عينة تعريفية من الفصلين الأول والثاني {product.previewOnly ? 'من دليل التجارة الرقمية.' : `ضمن حزمة ${product.packageRoot}`}");
    s=replaceOne(s,"            onClick={() => {\n              onClose();\n              onOrderProduct(product);\n            }}","            onClick={() => {\n              onClose();\n              if (!product.previewOnly) onOrderProduct(product);\n            }}");
    return replaceOne(s,"<MessageCircle className=\"h-4 w-4 shrink-0\" aria-hidden=\"true\" />\n            <span>اطلب النسخة الكاملة ({product.priceLabel})</span>",
      "{product.previewOnly ? <X className=\"h-4 w-4 shrink-0\" aria-hidden=\"true\" /> : <MessageCircle className=\"h-4 w-4 shrink-0\" aria-hidden=\"true\" />}\n            <span>{product.previewOnly ? 'العودة إلى المتجر' : `اطلب النسخة الكاملة (${product.priceLabel})`}</span>");
  });
  await adapt('src/components/Footer.tsx',s=>{
    s=replaceOne(s,'  const currentYear = new Date().getFullYear();\n','');
    s=replaceOne(s,'© {currentYear} {STORE_CONFIG.brandArabic}. جميع الحقوق محفوظة.',copyright);
    return replaceOne(s,'التحصيل والتنسيق عبر واتساب · تواصل بديل:', 'الدفع الإلكتروني مقفّل · تأكيد الطلب يدويًا عبر واتساب · تواصل بديل:');
  });
  process.chdir(stage);
  await build({configFile:false,root:stage,publicDir:false,plugins:[pluginReact(),tailwindcss()],resolve:{alias:{'@':stage},dedupe:['react','react-dom','lucide-react']},
    build:{outDir:out,emptyOutDir:true,sourcemap:false,rollupOptions:{output:{entryFileNames:'assets/original-store.js',chunkFileNames:'assets/original-[hash].js',assetFileNames:'assets/original-store[extname]'}}}});
  // Add install metadata without altering the archived storefront source.
  const index=join(out,'index.html');
  const installHead=[
    '    <meta name="theme-color" content="#0B0B0D" />',
    '    <link rel="manifest" href="/manifest.webmanifest" />',
    '    <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />',
    '    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
    '    <script src="/pwa-register.js" defer></script>',
  ].join('\n');
  await writeFile(index,replaceOne(await text(index),'  </head>',installHead+'\n  </head>'));
} finally {process.chdir(root);await rm(stage,{recursive:true,force:true});}
