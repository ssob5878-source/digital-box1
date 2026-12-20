import { Mail, MessageCircle } from 'lucide-react';
import { DigitalBoxMark } from '@/src/components/Navbar';
import { STORE_CONFIG } from '@/src/data/catalog';
import { buildDirectWhatsAppUrl } from '@/src/utils/whatsapp';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#070709] py-10 sm:py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <DigitalBoxMark className="h-7 w-7 shrink-0" />
          <div>
            <div className="font-display text-base font-bold text-[#F5F3EE]">
              {STORE_CONFIG.brandArabic} · {STORE_CONFIG.brandEnglish}
            </div>
            <p className="text-xs text-[#A19D94]">
              منتجات رقمية جاهزة وخدمات رقمية مصغّرة بمعيار احترافي
            </p>
          </div>
        </div>

        <nav
          aria-label="روابط التذييل"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#A19D94]"
        >
          <a href="#hero" className="hover:text-[#F5F3EE] transition-colors">
            الرئيسية
          </a>
          <a href="#products" className="hover:text-[#F5F3EE] transition-colors">
            المنتجات الرقمية
          </a>
          <a href="#services" className="hover:text-[#F5F3EE] transition-colors">
            الخدمات الرقمية
          </a>
          <a href="#how-to-order" className="hover:text-[#F5F3EE] transition-colors">
            كيف تطلب
          </a>
          <a
            href={buildDirectWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#D8B467] hover:underline"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>واتساب المباشر</span>
          </a>
          <a
            href={`mailto:${STORE_CONFIG.contactEmail}`}
            dir="ltr"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F5F3EE]/85 hover:text-[#D8B467] transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-[#D8B467]" aria-hidden="true" />
            <span>{STORE_CONFIG.contactEmail}</span>
          </a>
        </nav>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-white/10 px-4 pt-6 text-xs text-[#A19D94] sm:px-6 flex flex-wrap items-center justify-between gap-2">
        <span>
          © {currentYear} {STORE_CONFIG.brandArabic}. جميع الحقوق محفوظة.
        </span>
        <span>التحصيل والتنسيق عبر واتساب · تواصل بديل: {STORE_CONFIG.contactEmail}</span>
      </div>
    </footer>
  );
}
