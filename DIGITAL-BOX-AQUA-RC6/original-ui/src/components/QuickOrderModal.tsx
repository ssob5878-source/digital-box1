import { Check, Copy, Mail, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  COLLECTION_METHODS,
  CollectionMethodId,
  DIGITAL_PRODUCTS,
  DIGITAL_SERVICES,
  STORE_CONFIG,
} from '@/src/data/catalog';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  WhatsAppOrderPayload,
} from '@/src/utils/whatsapp';

export interface OrderSelection {
  type: 'product' | 'service';
  id: string;
}

interface QuickOrderModalProps {
  isOpen: boolean;
  initialSelection: OrderSelection | null;
  onClose: () => void;
}

export function QuickOrderModal({
  isOpen,
  initialSelection,
  onClose,
}: QuickOrderModalProps) {
  const [itemType, setItemType] = useState<'product' | 'service'>('product');
  const [selectedId, setSelectedId] = useState<string>(DIGITAL_PRODUCTS[0]?.id ?? '');
  const [methodId, setMethodId] = useState<CollectionMethodId>(
    COLLECTION_METHODS[0].id
  );
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialSelection) {
      setItemType(initialSelection.type);
      setSelectedId(initialSelection.id);
    } else {
      setItemType('product');
      setSelectedId(DIGITAL_PRODUCTS[0]?.id ?? '');
    }
    setCopied(false);
  }, [isOpen, initialSelection]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleSwitchType = (nextType: 'product' | 'service') => {
    setItemType(nextType);
    if (nextType === 'product') {
      setSelectedId(DIGITAL_PRODUCTS[0]?.id ?? '');
    } else {
      setSelectedId(DIGITAL_SERVICES[0]?.id ?? '');
    }
  };

  const selectedItem = useMemo(() => {
    if (itemType === 'product') {
      return (
        DIGITAL_PRODUCTS.find((p) => p.id === selectedId) ?? DIGITAL_PRODUCTS[0]
      );
    }
    return DIGITAL_SERVICES.find((s) => s.id === selectedId) ?? DIGITAL_SERVICES[0];
  }, [itemType, selectedId]);

  const availableMethods = useMemo(() => {
    if (itemType === 'product') {
      const prod = selectedItem as (typeof DIGITAL_PRODUCTS)[number] | undefined;
      if (prod?.paymentMethods && prod.paymentMethods.length > 0) {
        return COLLECTION_METHODS.filter((m) =>
          prod.paymentMethods?.includes(m.name)
        );
      }
    }
    return COLLECTION_METHODS;
  }, [itemType, selectedItem]);

  const selectedMethod = useMemo(() => {
    return (
      availableMethods.find((m) => m.id === methodId) ?? availableMethods[0]
    );
  }, [availableMethods, methodId]);

  const payload: WhatsAppOrderPayload | null = useMemo(() => {
    if (!selectedItem || !selectedMethod) return null;
    if (itemType === 'product') {
      const prod = selectedItem as (typeof DIGITAL_PRODUCTS)[number];
      return {
        itemType: 'منتج رقمي',
        itemName: prod.title,
        itemCode: prod.code,
        priceLabel: prod.priceNote
          ? `${prod.priceLabel} (${prod.priceNote})`
          : prod.priceLabel,
        collectionMethodName: selectedMethod.name,
        customerName,
        notes,
      };
    }
    const srv = selectedItem as (typeof DIGITAL_SERVICES)[number];
    return {
      itemType: 'خدمة رقمية',
      itemName: srv.title,
      priceLabel: srv.startingPriceLabel,
      collectionMethodName: selectedMethod.name,
      customerName,
      notes,
    };
  }, [itemType, selectedItem, selectedMethod, customerName, notes]);

  if (!isOpen || !payload) return null;

  const whatsappUrl = buildWhatsAppOrderUrl(payload);
  const formattedPreview = buildWhatsAppOrderMessage(payload);

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(formattedPreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-order-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#111116] text-[#F5F3EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4 sm:p-6">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#D8B467]">
              طلب مباشر وتنسيق تحصيل عبر واتساب
            </p>
            <h3
              id="quick-order-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F5F3EE]"
            >
              نافذة الطلب السريعة
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الطلب"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#070709] p-2 text-[#A19D94] transition-colors hover:border-[#D8B467]/50 hover:text-[#F5F3EE] min-h-[40px] min-w-[40px]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Step 1: Type Switcher + Item Select */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-[#F5F3EE]">
              1. اختر نوع الطلب والعنصر
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#070709] p-1">
              <button
                type="button"
                onClick={() => handleSwitchType('product')}
                className={`rounded-md py-2 text-xs sm:text-sm font-medium transition-colors min-h-[38px] ${
                  itemType === 'product'
                    ? 'bg-[#D8B467] text-[#070709] font-bold'
                    : 'text-[#A19D94] hover:text-[#F5F3EE]'
                }`}
              >
                منتج رقمي جاهز
              </button>
              <button
                type="button"
                onClick={() => handleSwitchType('service')}
                className={`rounded-md py-2 text-xs sm:text-sm font-medium transition-colors min-h-[38px] ${
                  itemType === 'service'
                    ? 'bg-[#D8B467] text-[#070709] font-bold'
                    : 'text-[#A19D94] hover:text-[#F5F3EE]'
                }`}
              >
                خدمة رقمية مصغّرة
              </button>
            </div>

            <select
              aria-label="اختر المنتج أو الخدمة"
              value={selectedItem?.id ?? ''}
              onChange={(e) => setSelectedId(e.target.value)}
              className="mt-3 w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F5F3EE] focus:border-[#D8B467] focus:outline-none min-h-[44px]"
            >
              {itemType === 'product'
                ? DIGITAL_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} — {p.priceLabel}
                    </option>
                  ))
                : DIGITAL_SERVICES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} — {s.startingPriceLabel}
                    </option>
                  ))}
            </select>
          </div>

          {/* Step 2: 5 Collection Methods ONLY */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label className="text-xs sm:text-sm font-semibold text-[#F5F3EE]">
                2. وسيلة التحصيل المفضلة
              </label>
              <span className="text-[11px] sm:text-xs text-[#D8B467]">
                دون اشتراط نسبة مقدم · دون أرقام حسابات علنية
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="اختر وسيلة التحصيل المفضلة"
              className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              {availableMethods.map((method) => {
                const isSelected = method.id === selectedMethod.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setMethodId(method.id)}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-3 text-right transition-colors min-h-[52px] ${
                      isSelected
                        ? 'border-[#D8B467] bg-[#D8B467]/12 text-[#F5F3EE]'
                        : 'border-white/10 bg-[#070709] text-[#A19D94] hover:border-white/25 hover:text-[#F5F3EE]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#F5F3EE]">
                        {method.name}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-[#A19D94]">
                        {method.note}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-[#D8B467] bg-[#D8B467] text-[#070709]'
                          : 'border-white/30'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Optional Customer Name & Notes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-customer-name"
                className="block text-xs font-medium text-[#A19D94]"
              >
                الاسم (اختياري)
              </label>
              <input
                id="order-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="مثال: أحمد محمد"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F3EE] placeholder:text-[#A19D94]/60 focus:border-[#D8B467] focus:outline-none min-h-[42px]"
              />
            </div>

            <div>
              <label
                htmlFor="order-notes"
                className="block text-xs font-medium text-[#A19D94]"
              >
                ملاحظات سريعة (اختياري)
              </label>
              <input
                id="order-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي تفاصيل أو استفسار إضافي"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F3EE] placeholder:text-[#A19D94]/60 focus:border-[#D8B467] focus:outline-none min-h-[42px]"
              />
            </div>
          </div>

          {/* Message Preview */}
          <div className="rounded-xl border border-white/10 bg-[#070709] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#D8B467]">
                معاينة رسالة واتساب الجاهزة:
              </span>
              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[#A19D94] transition-colors hover:text-[#F5F3EE]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
                    <span className="text-[#D8B467]">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>نسخ النص</span>
                  </>
                )}
              </button>
            </div>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#A19D94]">
              {formattedPreview}
            </pre>
          </div>

          {/* Policy Summary Notice */}
          <div className="space-y-2 rounded-lg border border-white/10 bg-[#0B0B0F] px-3.5 py-2.5 text-xs leading-relaxed text-[#A19D94]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]"
                aria-hidden="true"
              />
              <span>
                {itemType === 'product'
                  ? 'سياسة المنتجات الرقمية: يتم تسليم ملفات الحزمة فور تأكيد التحويل في المحادثة، ولا يُقبل الاسترجاع بعد التسليم إلا في حال وجود خلل تقني.'
                  : 'سياسة الخدمات الرقمية: لا يُشترط دفع مقدم عبر الموقع؛ تُحدد مراحل التنفيذ والتسليم وجولات التعديل بوضوح في محادثة واتساب.'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#D8B467]" aria-hidden="true" />
              <span>وسيلة تواصل بديلة:</span>
              <a
                href={`mailto:${STORE_CONFIG.contactEmail}`}
                dir="ltr"
                className="font-mono text-[#F5F3EE] hover:text-[#D8B467]"
              >
                {STORE_CONFIG.contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Footer Confirm Action (Real <a> tag avoiding window.open) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0F] p-4 sm:p-5">
          <div className="min-w-0">
            <span className="block text-xs text-[#A19D94]">الإجمالي / السعر المعلن</span>
            <span className="font-display text-base sm:text-lg font-bold text-[#D8B467] tabular-nums">
              {payload.priceLabel}
            </span>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sheen inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-3 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>تأكيد وإرسال عبر واتساب</span>
          </a>
        </div>
      </div>
    </div>
  );
}
