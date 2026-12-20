import { ArrowLeft, Landmark, ShieldCheck } from 'lucide-react';
import { COLLECTION_METHODS, STORE_POLICIES } from '@/src/data/catalog';

interface HowToOrderSectionProps {
  onOpenQuickOrder: () => void;
}

const ORDER_STEPS = [
  {
    number: '01',
    title: 'اختر المنتج أو الخدمة',
    description:
      'تصفح تفاصيل الحزمة أو مخرجات الخدمة، وعاين العينة المجانية للمنتجات الداعمة لها قبل اتخاذ قرارك.',
  },
  {
    number: '02',
    title: 'حدّد وسيلة التحصيل المفضلة',
    description:
      'افتح نافذة الطلب السريعة واختر إحدى الوسائل الخمس المعتمدة لدينا دون اشتراط أي نسبة مقدم في الموقع.',
  },
  {
    number: '03',
    title: 'أكّد الطلب عبر واتساب',
    description:
      'تُجهَّز رسالة عربية مرتبة تلقائياً باسم العنصر وسعره ووسيلة التحصيل المختارة، وتُنَسّق بقية الخطوات مباشرة.',
  },
];

export function HowToOrderSection({ onOpenQuickOrder }: HowToOrderSectionProps) {
  return (
    <section
      id="how-to-order"
      className="reveal-section bg-[#070709] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#D8B467]">
              آلية الطلب والتحصيل والسياسات
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] [text-wrap:balance]">
              طلب مباشر وشفاف عبر واتساب دون بوابات معقدة
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#A19D94]">
              لا نعرض أرقام حسابات بنكية علنية ولا نفرض دفع مقدم إلكتروني؛ يتم تنسيق التحصيل
              والاستلام مباشرة معك عبر المحادثة الرسمية.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenQuickOrder}
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-3 text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] whitespace-nowrap self-start md:self-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
          >
            <span>افتح نافذة الطلب السريعة</span>
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Order Steps */}
        <div className="reveal-grid mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ORDER_STEPS.map((step, index) => (
            <div
              key={step.number}
              style={{ '--stagger-delay': `${index * 95}ms` } as React.CSSProperties}
              className="reveal-stagger card-sheen rounded-xl border border-white/10 bg-[#111116] p-5 sm:p-6"
            >
              <span className="font-mono text-sm font-semibold text-[#D8B467] tabular-nums">
                {step.number}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[#F5F3EE]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A19D94]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Authorized 5 Collection Methods + Store Policies */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 5 Collection Methods */}
          <div className="rounded-xl border border-white/10 bg-[#111116] p-5 sm:p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#D8B467]">
              <Landmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>وسائل التحصيل المعتمدة (5 وسائل)</span>
            </div>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
              تختار الوسيلة الأنسب لك عند تأكيد الطلب، دون اشتراط نسبة مقدم ودون نشر أرقام
              حسابات عامة.
            </p>

            <ul className="mt-4 divide-y divide-white/10">
              {COLLECTION_METHODS.map((method) => (
                <li key={method.id} className="py-3 first:pt-1 last:pb-0">
                  <div className="font-display text-sm font-bold text-[#F5F3EE]">
                    {method.name}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#A19D94]">
                    {method.note}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div className="rounded-xl border border-white/10 bg-[#111116] p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#D8B467]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>سياسة المنتجات الرقمية والخدمات</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {STORE_POLICIES.map((policy) => (
                <div key={policy.title}>
                  <h3 className="font-display text-base font-bold text-[#F5F3EE]">
                    {policy.title}
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
                    {policy.items.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D8B467]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
