import { Check, Clock, MessageCircle, RefreshCw, X } from 'lucide-react';
import { useEffect } from 'react';
import { DigitalService } from '@/src/data/catalog';

interface ServiceDetailsModalProps {
  service: DigitalService | null;
  onClose: () => void;
  onOrderService: (service: DigitalService) => void;
}

export function ServiceDetailsModal({
  service,
  onClose,
  onOrderService,
}: ServiceDetailsModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-details-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#111116] text-[#F5F3EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4 sm:p-6">
          <div className="min-w-0">
            <span className="text-xs font-medium text-[#D8B467]">{service.category}</span>
            <h3
              id="service-details-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F5F3EE]"
            >
              {service.title}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#A19D94]">
              {service.shortDescription}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل الخدمة"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#070709] p-2 text-[#A19D94] transition-colors hover:border-[#D8B467]/50 hover:text-[#F5F3EE] min-h-[40px] min-w-[40px]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Quick Specs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-[#070709] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#A19D94]">
                <Clock className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                <span>مدة التنفيذ</span>
              </div>
              <div className="mt-1 font-display text-sm font-bold text-[#F5F3EE] tabular-nums">
                {service.deliveryTime}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#070709] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[#A19D94]">
                <RefreshCw className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                <span>جولات التعديل</span>
              </div>
              <div className="mt-1 font-display text-sm font-bold text-[#F5F3EE] tabular-nums">
                {service.revisions}
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#070709] p-3.5">
              <div className="text-xs text-[#A19D94]">السعر الابتدائي</div>
              <div className="mt-1 font-display text-sm font-bold text-[#D8B467] tabular-nums">
                {service.startingPriceLabel}
              </div>
            </div>
          </div>

          {/* Deliverables */}
          <div>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#F5F3EE]">
              ما يستلمه العميل عند التسليم
            </h4>
            <ul className="mt-3 space-y-2.5 rounded-xl border border-white/10 bg-[#070709]/70 p-4 text-xs sm:text-sm leading-relaxed text-[#F5F3EE]/90">
              {service.deliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Workflow Steps */}
          <div>
            <h4 className="font-display text-sm sm:text-base font-bold text-[#F5F3EE]">
              مراحل تنفيذ الخدمة
            </h4>
            <ol className="mt-3 space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#A19D94]">
              {service.workflowSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-[#D8B467] tabular-nums mt-0.5">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Scope Note */}
          <p className="rounded-lg border border-white/10 bg-[#0B0B0F] px-4 py-3 text-xs leading-relaxed text-[#A19D94]">
            <strong className="text-[#F5F3EE]">ملاحظة نطاق العمل: </strong>
            {service.excludedNote}
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0F] p-4 sm:p-5">
          <div className="text-xs text-[#A19D94]">
            لا يُشترط دفع نسبة مقدم قبل التنسيق عبر واتساب
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOrderService(service);
            }}
            className="btn-sheen inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] min-h-[44px] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>اطلب الخدمة عبر واتساب</span>
          </button>
        </div>
      </div>
    </div>
  );
}
