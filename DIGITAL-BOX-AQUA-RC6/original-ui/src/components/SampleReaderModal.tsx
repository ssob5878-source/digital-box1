import { CheckSquare, FileText, Globe, MessageCircle, Square, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DigitalProduct } from '@/src/data/catalog';

interface SampleReaderModalProps {
  product: DigitalProduct | null;
  onClose: () => void;
  onOrderProduct: (product: DigitalProduct) => void;
}

export function SampleReaderModal({
  product,
  onClose,
  onOrderProduct,
}: SampleReaderModalProps) {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'html' | 'pdf'>('html');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setChapterIdx(0);
    setPreviewMode('html');
    setCheckedItems({});
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product || !product.sampleChapters || product.sampleChapters.length === 0) {
    return null;
  }

  const chapters = product.sampleChapters;
  const activeChapter = chapters[chapterIdx] ?? chapters[0];

  const toggleChecklist = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-reader-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-white/15 bg-[#111116] text-[#F5F3EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#D8B467]">
              معاينة العينة المجانية · {product.code}
            </p>
            <h3
              id="sample-reader-title"
              className="mt-1 font-display text-base sm:text-xl font-bold text-[#F5F3EE]"
            >
              {product.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق معاينة العينة"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#070709] p-2 text-[#A19D94] transition-colors hover:border-[#D8B467]/50 hover:text-[#F5F3EE] min-h-[40px] min-w-[40px]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher + Chapter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B0B0F] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {chapters.map((chapter, idx) => (
              <button
                key={chapter.index}
                type="button"
                onClick={() => setChapterIdx(idx)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                  idx === chapterIdx
                    ? 'bg-[#D8B467] text-[#070709] font-semibold'
                    : 'border border-white/10 bg-[#111116] text-[#A19D94] hover:text-[#F5F3EE]'
                }`}
              >
                الفصل {chapter.index}
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="وضع معاينة العينة"
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#111116] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === 'html'}
              onClick={() => setPreviewMode('html')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'html'
                  ? 'bg-[#D8B467]/20 text-[#D8B467]'
                  : 'text-[#A19D94] hover:text-[#F5F3EE]'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>HTML التفاعلية</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === 'pdf'}
              onClick={() => setPreviewMode('pdf')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'pdf'
                  ? 'bg-[#D8B467]/20 text-[#D8B467]'
                  : 'text-[#A19D94] hover:text-[#F5F3EE]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>محاكاة PDF</span>
            </button>
          </div>
        </div>

        {/* Reader Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {previewMode === 'html' ? (
            <div className="space-y-5">
              <div>
                <span className="font-mono text-xs text-[#D8B467]">
                  فصل {activeChapter.index} · تصفح تفاعلي
                </span>
                <h4 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#F5F3EE]">
                  {activeChapter.title}
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-[#A19D94]">
                  {activeChapter.summary}
                </p>
              </div>

              <div className="space-y-3 text-sm sm:text-base leading-[1.85] text-[#F5F3EE]/90">
                {activeChapter.excerpt.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Interactive Checklist Preview */}
              <div className="rounded-xl border border-[#D8B467]/25 bg-[#070709] p-4">
                <div className="text-xs font-semibold text-[#D8B467]">
                  قائمة تحقق تفاعلية (جرّب التأشير كما في نسخة HTML):
                </div>
                <ul className="mt-3 space-y-2">
                  {activeChapter.checklist.map((item, idx) => {
                    const key = `${activeChapter.index}-${idx}`;
                    const checked = Boolean(checkedItems[key]);
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() => toggleChecklist(key)}
                          className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-right text-xs sm:text-sm transition-colors hover:bg-white/5 min-h-[40px]"
                        >
                          {checked ? (
                            <CheckSquare
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#D8B467]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Square
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#A19D94]"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={
                              checked
                                ? 'text-[#A19D94] line-through'
                                : 'text-[#F5F3EE]'
                            }
                          >
                            {item}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            /* Editorial Print PDF Simulation Frame */
            <div className="mx-auto max-w-xl rounded-lg border border-[#D8B467]/25 bg-[#F5F3EE] p-6 sm:p-8 text-[#111116]">
              <div className="flex items-center justify-between border-b border-black/10 pb-3 text-[11px] text-neutral-600">
                <span>{product.title}</span>
                <span className="font-mono">PDF · الفصل {activeChapter.index}</span>
              </div>

              <h4 className="mt-5 font-display text-lg sm:text-xl font-bold text-[#070709]">
                {activeChapter.title}
              </h4>
              <p className="mt-1 text-xs sm:text-sm text-neutral-600">
                {activeChapter.summary}
              </p>

              <div className="mt-4 space-y-3 text-sm leading-[1.9] text-neutral-800">
                {activeChapter.excerpt.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-6 border-t border-black/10 pt-4">
                <div className="text-xs font-bold text-neutral-800">
                  ملخص نقاط الفصل للطباعة:
                </div>
                <ul className="mt-2 space-y-1.5 text-xs text-neutral-700 list-disc pr-4">
                  {activeChapter.checklist.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0B0B0F] p-4 sm:p-5">
          <p className="text-xs text-[#A19D94]">
            هذه عينة تعريفية من الفصلين الأول والثاني ضمن حزمة {product.packageRoot}
          </p>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOrderProduct(product);
            }}
            className="btn-sheen inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] min-h-[44px] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>اطلب النسخة الكاملة ({product.priceLabel})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
