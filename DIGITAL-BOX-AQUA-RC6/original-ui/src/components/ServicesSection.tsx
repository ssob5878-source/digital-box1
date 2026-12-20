import { CheckSquare, Clock, FileText, Layers, MessageCircle, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DIGITAL_SERVICES, DigitalService } from '@/src/data/catalog';

interface ServicesSectionProps {
  onSelectServiceDetails: (service: DigitalService) => void;
  onOrderService: (service: DigitalService) => void;
}

function ServiceImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16161D] via-[#111116] to-[#070709] p-4 text-center">
        <Layers className="h-7 w-7 text-[#D8B467]/75" aria-hidden="true" />
        <span className="mt-1.5 font-display text-xs font-semibold text-[#F5F3EE]/85">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] group-active:scale-[1.04]"
    />
  );
}

export function ServicesSection({
  onSelectServiceDetails,
  onOrderService,
}: ServicesSectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(DIGITAL_SERVICES.map((s) => s.category)));
    return ['الكل', ...unique];
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'الكل') return DIGITAL_SERVICES;
    return DIGITAL_SERVICES.filter((srv) => srv.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      id="services"
      className="reveal-section border-b border-white/10 bg-[#0B0B0F] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#D8B467]">
              الخدمات الرقمية المصغّرة
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] [text-wrap:balance]">
              خدمات تنفيذ واضحة المخرجات والمدة والتكلفة
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#A19D94]">
              كل خدمة تتضمن مدة تسليم محددة، عدد جولات تعديل معلن، وقائمة دقيقة بما تستلمه
              عند الإنجاز دون التزامات غامضة.
            </p>
          </div>
        </div>

        {/* Service Category Filter */}
        <div
          role="tablist"
          aria-label="تصنيف الخدمات الرقمية"
          className="mt-8 flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#111116] p-1 w-full sm:w-fit"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467] ${
                  active
                    ? 'bg-[#D8B467] text-[#070709] font-semibold'
                    : 'text-[#A19D94] hover:text-[#F5F3EE]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Micro-Services Grid */}
        <div className="reveal-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service, index) => (
            <article
              key={service.id}
              style={{ '--stagger-delay': `${index * 95}ms` } as React.CSSProperties}
              className="reveal-stagger card-sheen group flex flex-col justify-between overflow-hidden rounded-xl border border-white/12 bg-[#111116]"
            >
              <div>
                {/* 4:3 Service Visual Header with gentle hover/touch zoom */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-[#070709]">
                  <ServiceImage
                    src={service.imageUrl}
                    alt={service.title}
                    title={service.title}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111116]/75 via-transparent to-transparent"
                  />
                </div>

                <div className="p-5 sm:p-6 pb-0 sm:pb-0">
                  {/* Editorial Number + Category */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A19D94]">
                    <span className="font-medium text-[#D8B467]">{service.category}</span>
                    <span className="font-mono tabular-nums text-[#A19D94]/80">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[#F5F3EE]">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A19D94]">
                    {service.shortDescription}
                  </p>

                  {/* Delivery, Revisions & Starting Price Specs */}
                  <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[#A19D94]">
                        <Clock className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                        <span>مدة التنفيذ</span>
                      </dt>
                      <dd className="font-medium text-[#F5F3EE] tabular-nums">
                        {service.deliveryTime}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[#A19D94]">
                        <RefreshCw className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                        <span>جولات التعديل</span>
                      </dt>
                      <dd className="font-medium text-[#F5F3EE] tabular-nums">
                        {service.revisions}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 text-[#A19D94]">
                        <CheckSquare className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                        <span>السعر الابتدائي</span>
                      </dt>
                      <dd className="font-display text-base font-bold text-[#D8B467] tabular-nums">
                        {service.startingPriceLabel}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/10 p-5 sm:p-6 pt-4 sm:pt-4">
                <button
                  type="button"
                  onClick={() => onOrderService(service)}
                  className="btn-sheen inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D8B467] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] min-w-[120px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>اطلب الخدمة</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectServiceDetails(service)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#070709]/60 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#F5F3EE] transition-colors hover:border-[#D8B467]/60 hover:text-[#D8B467] active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                >
                  <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>تفاصيل الاستلام</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
