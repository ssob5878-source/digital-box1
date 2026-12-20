import { BookOpen, Download, Eye, Layers, Mail, MessageCircle, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DIGITAL_PRODUCTS,
  DigitalProduct,
  ProductCategory,
} from '@/src/data/catalog';
import { buildDirectBookPurchaseUrl } from '@/src/utils/whatsapp';

interface ProductsSectionProps {
  onSelectProductDetails: (product: DigitalProduct) => void;
  onPreviewProductSample: (product: DigitalProduct) => void;
  onOrderProduct: (product: DigitalProduct) => void;
}

type ProductFilter = 'الكل' | ProductCategory;

const FILTER_OPTIONS: ProductFilter[] = ['الكل', 'كتب وأدلة', 'قوالب وملفات'];

const GALLERY_LABELS = [
  'الكتابين المتراكبين',
  'الكتاب على القاعدة الحجرية',
  'الكتاب بجانب القلم النحاسي',
];

function ProductGalleryShowcase({
  product,
  isCardPaused,
}: {
  product: DigitalProduct;
  isCardPaused: boolean;
}) {
  const images = useMemo(() => {
    if (product.galleryImages && product.galleryImages.length > 0) {
      return product.galleryImages;
    }
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product.galleryImages, product.imageUrl]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (images.length <= 1 || isCardPaused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [images.length, isCardPaused, reducedMotion, activeIndex]);

  const hasMultiple = images.length > 1;

  return (
    <div>
      {/* 4:3 Full-Bleed Media Container (No gray side gaps, object-cover object-center) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl border-b border-white/10 bg-[#0B0B0F]">
        {images.length === 0 ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16161D] via-[#111116] to-[#070709] p-6 text-center">
            <Layers className="h-8 w-8 text-[#D8B467]/75" aria-hidden="true" />
            <span className="mt-2 font-display text-sm font-semibold text-[#F5F3EE]/85">
              {product.title}
            </span>
          </div>
        ) : (
          images.map((src, idx) => {
            const isActive = idx === activeIndex;
            const isFailed = Boolean(failedMap[idx]);

            return (
              <div
                key={`${product.id}-img-${idx}`}
                aria-hidden={!isActive}
                style={{
                  transform: reducedMotion
                    ? 'none'
                    : isActive
                      ? 'perspective(1000px) rotateY(0deg) scale(1)'
                      : 'perspective(1000px) rotateY(4deg) scale(0.96)',
                  opacity: isActive ? 1 : 0,
                  zIndex: isActive ? 2 : 1,
                  transition: reducedMotion
                    ? 'none'
                    : 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1), opacity 850ms ease',
                }}
                className="absolute inset-0 overflow-hidden"
              >
                {isFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16161D] via-[#111116] to-[#070709] p-6 text-center">
                    <Layers className="h-8 w-8 text-[#D8B467]/75" aria-hidden="true" />
                    <span className="mt-2 font-display text-sm font-semibold text-[#F5F3EE]/85">
                      {product.title}
                    </span>
                  </div>
                ) : (
                  <img
                    src={src}
                    alt={
                      hasMultiple
                        ? `${product.title} — ${GALLERY_LABELS[idx] ?? `لقطة ${idx + 1}`}`
                        : product.title
                    }
                    referrerPolicy="no-referrer"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    onError={() =>
                      setFailedMap((prev) => ({ ...prev, [idx]: true }))
                    }
                    style={{
                      animationPlayState: isCardPaused ? 'paused' : 'running',
                    }}
                    className={`h-full w-full object-cover object-center ${
                      hasMultiple
                        ? isActive && !reducedMotion
                          ? 'animate-card-breath'
                          : ''
                        : 'transition-transform duration-500 ease-out group-hover:scale-[1.04] group-active:scale-[1.04]'
                    }`}
                  />
                )}
              </div>
            );
          })
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#111116]/60 via-transparent to-transparent"
        />
      </div>

      {/* 3 Subtle Golden Dots Below Image for Manual Switching */}
      {hasMultiple && (
        <div
          role="tablist"
          aria-label={`اختيار لقطة لمنتج ${product.title}`}
          className="flex items-center justify-center gap-1.5 border-b border-white/5 bg-[#111116] py-1.5"
        >
          {images.map((_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${product.id}-dot-${idx}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`عرض اللقطة ${idx + 1}: ${GALLERY_LABELS[idx] ?? ''}`}
                onClick={() => setActiveIndex(idx)}
                className="flex h-6 items-center justify-center px-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467] rounded-sm"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-4 bg-[#D8B467]/90'
                      : 'w-1.5 bg-[#D8B467]/30 hover:bg-[#D8B467]/60'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ProductsSection({
  onSelectProductDetails,
  onPreviewProductSample,
  onOrderProduct,
}: ProductsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ProductFilter>('الكل');
  const [selectedMethods, setSelectedMethods] = useState<Record<string, string>>({});
  const [pausedCardId, setPausedCardId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DIGITAL_PRODUCTS.filter((item) => {
      const matchesCategory =
        activeFilter === 'الكل' || item.category === activeFilter;
      if (!matchesCategory) return false;
      if (!query) return true;
      const haystack = [
        item.title,
        item.subtitle,
        item.code,
        item.shortDescription,
        item.category,
        ...item.formats,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [searchQuery, activeFilter]);

  return (
    <section
      id="products"
      className="reveal-section border-b border-white/10 bg-[#070709] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium text-[#D8B467]">
              المنتجات الرقمية الجاهزة
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F5F3EE] [text-wrap:balance]">
              أدلة وحزم رقمية مصممة للاستخدام الفوري
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#A19D94]">
              اطّلع على مكونات كل حزمة والفرق بين الصيغ المتاحة، وحمّل أو جرّب العينة
              المجانية قبل إرسال طلبك.
            </p>
          </div>

          <div className="text-xs sm:text-sm text-[#A19D94] tabular-nums">
            المعروض: <span className="font-semibold text-[#F5F3EE]">{filteredProducts.length}</span>{' '}
            من {DIGITAL_PRODUCTS.length}
          </div>
        </div>

        {/* Search + Filter Controls */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A19D94]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم أو الرمز (مثل DIGITAL COMMERCE PRO)..."
              aria-label="ابحث في المنتجات الرقمية"
              className="w-full rounded-lg border border-white/15 bg-[#111116] py-2.5 pr-10 pl-9 text-sm text-[#F5F3EE] placeholder:text-[#A19D94]/70 transition-colors focus:border-[#D8B467] focus:outline-none min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#A19D94] hover:text-[#F5F3EE]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="تصفية المنتجات حسب النوع"
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#111116] p-1"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(option)}
                  className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467] ${
                    isActive
                      ? 'bg-[#D8B467] text-[#070709] font-semibold'
                      : 'text-[#A19D94] hover:text-[#F5F3EE]'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-[#111116] p-8 text-center">
            <p className="font-display text-base font-semibold text-[#F5F3EE]">
              لا توجد منتجات مطابقة لخيار البحث الحالي
            </p>
            <p className="mt-1 text-sm text-[#A19D94]">
              جرّب مسح نص البحث أو اختيار تبويب «الكل» لعرض جميع المنتجات المتاحة.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('الكل');
              }}
              className="mt-4 inline-flex items-center justify-center rounded-lg border border-[#D8B467]/40 px-4 py-2 text-xs sm:text-sm font-semibold text-[#D8B467] hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[40px]"
            >
              إعادة ضبط التصفية
            </button>
          </div>
        ) : (
          <div className="reveal-grid mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {filteredProducts.map((product, index) => {
              const chosenTransfer =
                selectedMethods[product.id] ??
                product.paymentMethods?.[0] ??
                '';

              const directOrderHref = product.directWhatsappOrder
                ? buildDirectBookPurchaseUrl(
                    product.title,
                    product.priceNote
                      ? `${product.priceLabel} (${product.priceNote})`
                      : product.priceLabel,
                    chosenTransfer
                  )
                : '';

              return (
                <article
                  key={product.id}
                  style={{ '--stagger-delay': `${index * 95}ms` } as React.CSSProperties}
                  onMouseEnter={() => setPausedCardId(product.id)}
                  onMouseLeave={() => setPausedCardId((prev) => (prev === product.id ? null : prev))}
                  onTouchStart={() => setPausedCardId(product.id)}
                  onTouchEnd={() => setPausedCardId((prev) => (prev === product.id ? null : prev))}
                  onTouchCancel={() => setPausedCardId((prev) => (prev === product.id ? null : prev))}
                  className="reveal-stagger card-sheen group flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#111116]"
                >
                  <ProductGalleryShowcase
                    product={product}
                    isCardPaused={pausedCardId === product.id}
                  />

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    {/* Unboxed Typographic Metadata */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A19D94]">
                      <span className="font-medium text-[#D8B467]">{product.category}</span>
                      {product.code !== product.title && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tracking-tight tabular-nums">
                            {product.code}
                          </span>
                        </>
                      )}
                      {product.hasFreeSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#F5F3EE]">عينة مجانية متاحة</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-display text-lg sm:text-xl font-bold leading-snug text-[#F5F3EE]">
                      {product.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#A19D94]">
                      {product.shortDescription}
                    </p>

                    {/* Payment Methods Selector (when product specifies paymentMethods e.g. البسيري · العمقي · الكريمي · بن دول) */}
                    {product.paymentMethods && product.paymentMethods.length > 0 && (
                      <div className="mt-4 border-t border-white/10 pt-3.5">
                        <div className="text-xs text-[#A19D94]">
                          <span>طرق الدفع المتاحة: </span>
                          <span className="text-[#F5F3EE]">
                            {product.paymentMethods.join(' · ')}
                          </span>
                        </div>
                        <div
                          role="group"
                          aria-label={`اختر جهة التحويل لـ ${product.title}`}
                          className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                        >
                          {product.paymentMethods.map((methodName) => {
                            const active = chosenTransfer === methodName;
                            return (
                              <button
                                key={methodName}
                                type="button"
                                onClick={() =>
                                  setSelectedMethods((prev) => ({
                                    ...prev,
                                    [product.id]: methodName,
                                  }))
                                }
                                className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap min-h-[34px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467] ${
                                  active
                                    ? 'border-[#D8B467] bg-[#D8B467]/15 text-[#D8B467] font-semibold'
                                    : 'border-white/10 bg-[#070709]/70 text-[#A19D94] hover:border-white/25 hover:text-[#F5F3EE]'
                                }`}
                              >
                                {methodName}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Formats + Price Row */}
                    <div className="mt-auto pt-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-white/10 pt-4">
                        <div className="text-xs text-[#A19D94]">
                          <span>الصيغ: </span>
                          <span className="text-[#F5F3EE]">{product.formats.join(' / ')}</span>
                        </div>
                        <div className="text-left">
                          <div className="font-display text-lg font-bold text-[#D8B467] tabular-nums">
                            {product.priceLabel}
                          </div>
                          {product.priceNote && (
                            <div className="text-[11px] text-[#A19D94]">
                              {product.priceNote}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Responsive Action Buttons (320px Safe) */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {product.directWhatsappOrder ? (
                          <a
                            href={directOrderHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-sheen inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] min-w-[140px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                          >
                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>اطلب عبر واتساب</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOrderProduct(product)}
                            className="btn-sheen inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] min-w-[140px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                          >
                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>اطلب عبر واتساب</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectProductDetails(product)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#070709]/60 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#F5F3EE] transition-colors hover:border-[#D8B467]/60 hover:text-[#D8B467] active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                        >
                          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>التفاصيل</span>
                        </button>

                        {product.freeSamplePdfUrl && (
                          <a
                            href={product.freeSamplePdfUrl}
                            download="FREE-SAMPLE.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D8B467]/40 bg-transparent px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#D8B467] transition-colors hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                          >
                            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>تحميل العينة المجانية</span>
                          </a>
                        )}

                        {product.hasFreeSample &&
                          !product.freeSamplePdfUrl &&
                          product.sampleChapters && (
                            <button
                              type="button"
                              onClick={() => onPreviewProductSample(product)}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D8B467]/40 bg-transparent px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#D8B467] transition-colors hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                            >
                              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>معاينة العينة</span>
                            </button>
                          )}
                      </div>

                      {/* Alternative Email Contact (when configured) */}
                      {product.alternativeEmail && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-3 text-xs text-[#A19D94]">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                            <span>تواصل بديل:</span>
                          </span>
                          <a
                            href={`mailto:${product.alternativeEmail}`}
                            dir="ltr"
                            className="font-mono text-[#F5F3EE] hover:text-[#D8B467] transition-colors break-all"
                          >
                            {product.alternativeEmail}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
