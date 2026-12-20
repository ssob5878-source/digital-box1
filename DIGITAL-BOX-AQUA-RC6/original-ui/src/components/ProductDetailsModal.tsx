import { BookOpen, Check, Download, FolderOpen, Mail, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DigitalProduct } from '@/src/data/catalog';
import { buildDirectBookPurchaseUrl } from '@/src/utils/whatsapp';

interface ProductDetailsModalProps {
  product: DigitalProduct | null;
  onClose: () => void;
  onOpenSample: (product: DigitalProduct) => void;
  onOrderProduct: (product: DigitalProduct) => void;
}

export function ProductDetailsModal({
  product,
  onClose,
  onOpenSample,
  onOrderProduct,
}: ProductDetailsModalProps) {
  const [selectedAgency, setSelectedAgency] = useState<string>('');

  useEffect(() => {
    if (!product) return;
    setSelectedAgency(product.paymentMethods?.[0] ?? '');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const isAsciiPath = /^[A-Za-z0-9]/.test(product.packageRoot);
  const directHref = product.directWhatsappOrder
    ? buildDirectBookPurchaseUrl(
        product.title,
        product.priceNote
          ? `${product.priceLabel} (${product.priceNote})`
          : product.priceLabel,
        selectedAgency || product.paymentMethods?.[0]
      )
    : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-details-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#111116] text-[#F5F3EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4 sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A19D94]">
              <span className="font-medium text-[#D8B467]">{product.category}</span>
              {product.code !== product.title && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{product.code}</span>
                </>
              )}
            </div>
            <h3
              id="product-details-title"
              className="mt-1 font-display text-lg sm:text-2xl font-bold text-[#F5F3EE]"
            >
              {product.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#A19D94]">{product.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التفاصيل"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#070709] p-2 text-[#A19D94] transition-colors hover:border-[#D8B467]/50 hover:text-[#F5F3EE] min-h-[40px] min-w-[40px]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Full Product Description */}
          <p className="rounded-xl border border-white/10 bg-[#070709]/70 p-4 text-sm leading-relaxed text-[#F5F3EE]/90">
            {product.shortDescription}
          </p>

          {/* Package Contents */}
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-[#D8B467]">
              <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isAsciiPath ? (
                  <>
                    محتويات النسخة النهائية (
                    <span className="font-mono" dir="ltr">
                      {product.packageRoot}
                    </span>
                    )
                  </>
                ) : (
                  product.packageRoot
                )}
              </span>
            </div>

            <div className="mt-3 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#070709]/70">
              {product.packageContents.map((entry) => (
                <div key={entry.path} className="p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#F5F3EE]">
                      {entry.label}
                    </span>
                    <span
                      dir={/^[A-Za-z0-9]/.test(entry.path) ? 'ltr' : 'rtl'}
                      className="text-xs font-mono text-[#D8B467]/90 break-all"
                    >
                      {entry.path}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
                    {entry.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison */}
          <div>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#F5F3EE]">
              {product.freeSamplePdfUrl
                ? 'العينة المجانية والنسخة الكاملة'
                : 'الفرق بين نسختَي PDF وHTML التفاعلية'}
            </h4>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#070709]/70 p-4">
                <div className="font-display text-sm font-bold text-[#F5F3EE]">
                  {product.formatComparison.pdfTitle}
                </div>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
                  {product.formatComparison.pdfPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#D8B467]/30 bg-[#070709]/70 p-4">
                <div className="font-display text-sm font-bold text-[#D8B467]">
                  {product.formatComparison.htmlTitle}
                </div>
                <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
                  {product.formatComparison.htmlPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Payment Methods & Alternative Email when configured */}
          {(product.paymentMethods || product.alternativeEmail) && (
            <div className="rounded-xl border border-white/10 bg-[#070709]/70 p-4 space-y-3">
              {product.paymentMethods && (
                <div>
                  <div className="text-xs font-semibold text-[#D8B467]">
                    طرق الدفع المتاحة (اختر جهة التحويل قبل الطلب):
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.paymentMethods.map((methodName) => (
                      <button
                        key={methodName}
                        type="button"
                        onClick={() => setSelectedAgency(methodName)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
                          selectedAgency === methodName
                            ? 'border-[#D8B467] bg-[#D8B467]/15 text-[#D8B467] font-semibold'
                            : 'border-white/10 bg-[#111116] text-[#A19D94] hover:text-[#F5F3EE]'
                        }`}
                      >
                        {methodName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.alternativeEmail && (
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-xs text-[#A19D94]">
                  <Mail className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                  <span>وسيلة التواصل البديلة عبر البريد الإلكتروني:</span>
                  <a
                    href={`mailto:${product.alternativeEmail}`}
                    dir="ltr"
                    className="font-mono text-[#F5F3EE] hover:text-[#D8B467]"
                  >
                    {product.alternativeEmail}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0F] p-4 sm:p-5">
          <div>
            <span className="block text-xs text-[#A19D94]">السعر</span>
            <span className="font-display text-lg font-bold text-[#D8B467] tabular-nums">
              {product.priceLabel}
            </span>
            {product.priceNote && (
              <span className="block text-[11px] text-[#A19D94]">
                {product.priceNote}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {product.freeSamplePdfUrl && (
              <a
                href={product.freeSamplePdfUrl}
                download="FREE-SAMPLE.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg border border-[#D8B467]/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#D8B467] transition-colors hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[44px] whitespace-nowrap"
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
                  onClick={() => {
                    onClose();
                    onOpenSample(product);
                  }}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg border border-[#D8B467]/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#D8B467] transition-colors hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[44px] whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>معاينة العينة</span>
                </button>
              )}

            {product.directWhatsappOrder ? (
              <a
                href={directHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-sheen inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اطلب عبر واتساب</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOrderProduct(product);
                }}
                className="btn-sheen inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اطلب عبر واتساب</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
