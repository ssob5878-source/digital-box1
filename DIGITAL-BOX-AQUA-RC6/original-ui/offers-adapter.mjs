// Values already approved on work/services-v1; only the compiled copy uses them.
export const prices = {
  "launch": 25,
  "personal-finance-system": 29,
  "smart-business-dashboard": 39,
  "ai-business-assistant-kit": 45,
  "complete": 99,
};
export const copyright = '© 2026 Saeed pro. جميع الحقوق محفوظة. يُمنع النسخ أو إعادة البيع أو التوزيع دون إذن خطي.';

export function entries(catalog) {
  const images = {
    "launch":"ORIGINAL_PRODUCTS[2].imageUrl",
    "personal-finance-system":"ORIGINAL_PRODUCTS[1].imageUrl",
    "smart-business-dashboard":"'/assets/aistudio/image_c9ab292c_b6f9dfba.jpg'",
    "ai-business-assistant-kit":"'/assets/aistudio/image_47e8e5d8_c3dfe273.jpg'",
    "complete":"ORIGINAL_PRODUCTS[0].imageUrl",
    "focus":"'/src/assets/images/hero_slide_guides_tablets_1797582063480.jpg'",
  };
  const index = Object.fromEntries(catalog.map(p=>[p.slug,p]));
  const title = {
    "personal-finance-system":"نظام الإدارة المالية الشخصية",
    "ai-business-assistant-kit":"مساعد الأعمال بالذكاء الاصطناعي",
    "complete":"الباقة الكاملة",
  };
  return [...Object.keys(prices),"focus"].map(slug=>{
    const p=index[slug];
    if(!p&&slug!=="complete")throw Error("Unrecognized offer: "+slug);
    const bundle=slug==="complete", gift=slug==="focus";
    const contents=bundle ? catalog.map(e=>({path:e.slug,label:title[e.slug]??e.name,detail:"ضمن الباقة الكاملة"}))
       :p.contents.map(path=>({path,label:path.split('/').pop(),detail:"ملف تسليم داخل الحزمة"}));
    const desc=bundle?"كل الحزم الرقمية في باقة واحدة، ولوحة الإنتاجية هدية.":p.description;
    const item={
      id:slug,code:slug.toUpperCase(),title:title[slug]??p.name,subtitle:bundle?"جميع الحزم":gift?"هدية مع أي طلب":p.category,
      category:slug==="ai-business-assistant-kit"?"كتب وأدلة":"قوالب وملفات",
      shortDescription:desc,priceLabel:gift?"هدية مجانية مع أي طلب":prices[slug]+" ر.س",
      priceValue:prices[slug]??0,currency:"SAR",
      priceNote:gift?"تُسلَّم مع طلب مؤكد، وليست للبيع منفردة.":undefined,
      formats:bundle?["15 حزمة رقمية"]:Array.from(new Set(p.contents.map(f=>f.split(".").pop().toUpperCase()))),
      hasFreeSample:slug==="ai-business-assistant-kit",
      freeSamplePdfUrl: slug==="ai-business-assistant-kit"?"/10-arabic-ai-prompts.pdf":undefined,
      packageRoot:bundle?"Digital Box":slug,packageContents:contents,
      formatComparison:{pdfTitle:"ملفات الحزمة",pdfPoints:[desc],htmlTitle:"التسليم",htmlPoints:["يُنسَّق التسليم يدويًا بعد تأكيد الطلب."]},
    };
    return '{...'+JSON.stringify(item)+',imageUrl:'+images[slug]+'}';
  }).join(',\n');
}
