import { Menu, MessageCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STORE_CONFIG } from '@/src/data/catalog';
import { buildDirectWhatsAppUrl } from '@/src/utils/whatsapp';

interface NavbarProps {
  onOpenQuickOrder: () => void;
}

const NAV_LINKS = [
  { href: '#hero', label: 'الرئيسية' },
  { href: '#products', label: 'المنتجات الرقمية' },
  { href: '#services', label: 'الخدمات الرقمية' },
  { href: '#how-to-order', label: 'كيف تطلب' },
];

export function DigitalBoxMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
        stroke="#D8B467"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M18 3V18M18 18L31 10.5M18 18L5 10.5"
        stroke="#D8B467"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M18 18V33"
        stroke="#D8B467"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <path
        d="M11.5 14.25L18 18L24.5 14.25V21.75L18 25.5L11.5 21.75V14.25Z"
        fill="#D8B467"
        fillOpacity="0.14"
        stroke="#D8B467"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar({ onOpenQuickOrder }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateScrollProgress = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      setScrollProgress(ratio);
      rafId = 0;
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateScrollProgress);
    };

    updateScrollProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
      {/* Thin 2px Gold Scroll Progress Indicator (RTL transform-origin right, transform only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-white/5"
      >
        <div
          className="h-full w-full origin-right bg-gradient-to-l from-[#D8B467] via-[#F2D99B] to-[#B68D40] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Geometric Brand Mark + Single-Line Wordmark */}
        <a
          href="#hero"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8B467] rounded-sm"
        >
          <DigitalBoxMark className="h-7 w-7 shrink-0" />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F5F3EE]">
            {STORE_CONFIG.brandArabic}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#A19D94]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F5F3EE] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-center after:scale-x-0 after:bg-[#D8B467] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8B467] rounded-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Direct WhatsApp CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildDirectWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sheen inline-flex items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#070709] transition-colors duration-150 hover:bg-[#e4c47d] active:scale-[0.98] whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden min-[380px]:inline">تواصل واتساب</span>
            <span className="min-[380px]:hidden">واتساب</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-white/15 bg-[#111116] p-2 text-[#F5F3EE] transition-colors hover:border-[#D8B467]/50 active:scale-[0.98] min-h-[40px] min-w-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-white/10 bg-[#0B0B0F] px-4 py-4"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium text-[#F5F3EE] transition-colors hover:bg-[#111116] hover:text-[#D8B467] min-h-[44px]"
              >
                <span>{link.label}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuickOrder();
              }}
              className="mt-2 flex w-full items-center justify-center rounded-lg border border-[#D8B467]/40 bg-[#111116] px-4 py-2.5 text-sm font-semibold text-[#D8B467] transition-colors hover:bg-[#D8B467]/10 active:scale-[0.98] min-h-[44px]"
            >
              نافذة الطلب السريعة
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
