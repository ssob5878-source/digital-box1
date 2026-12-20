import { STORE_CONFIG } from '@/src/data/catalog';

export interface WhatsAppOrderPayload {
  itemType: 'منتج رقمي' | 'خدمة رقمية';
  itemName: string;
  itemCode?: string;
  priceLabel: string;
  collectionMethodName: string;
  customerName?: string;
  notes?: string;
}

export function buildWhatsAppOrderMessage(payload: WhatsAppOrderPayload): string {
  const lines: string[] = [
    `السلام عليكم ورحمة الله وبركاته،`,
    `أرغب في تأكيد طلب جديد من *${STORE_CONFIG.brandArabic}*:`,
    ``,
    `• النوع: ${payload.itemType}`,
    `• العنصر: ${payload.itemName}${payload.itemCode && payload.itemCode !== payload.itemName ? ` (${payload.itemCode})` : ''}`,
    `• السعر المعلن: ${payload.priceLabel}`,
    `• جهة التحويل / وسيلة التحصيل المختارة: ${payload.collectionMethodName}`,
  ];

  if (payload.customerName?.trim()) {
    lines.push(`• الاسم: ${payload.customerName.trim()}`);
  }

  if (payload.notes?.trim()) {
    lines.push(`• ملاحظات إضافية: ${payload.notes.trim()}`);
  }

  lines.push(``);
  lines.push(`بانتظار مشاركة بيانات التحصيل لإتمام الخطوات. شكراً لكم.`);

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const message = buildWhatsAppOrderMessage(payload);
  return `${STORE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildDirectBookPurchaseUrl(
  bookTitle: string,
  priceText: string,
  selectedMethod?: string
): string {
  const methodLine = selectedMethod
    ? `• جهة التحويل المختارة: ${selectedMethod}`
    : `• جهة التحويل المطلوبة: (أرجو الاختيار من: البسيري / العمقي / الكريمي / بن دول)`;

  const message = [
    `السلام عليكم ورحمة الله وبركاته،`,
    `أرغب في شراء كتاب *${bookTitle}* بسعر ${priceText}.`,
    methodLine,
    ``,
    `أرجو تزويدي ببيانات التحويل لإتمام الطلب واستلام النسخة الكاملة. شكراً لكم.`,
  ].join('\n');

  return `${STORE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildDirectWhatsAppUrl(customGreeting?: string): string {
  const text =
    customGreeting ??
    `السلام عليكم، أرغب في الاستفسار عن المنتجات والخدمات في ${STORE_CONFIG.brandArabic}.`;
  return `${STORE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}
