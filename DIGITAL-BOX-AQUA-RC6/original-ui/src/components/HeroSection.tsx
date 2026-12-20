import { ArrowDown, ArrowLeft, BookOpen, Layers } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES, HeroSlide, STORE_CONFIG } from '@/src/data/catalog';

interface HeroSectionProps {
  onPreviewFlagship: () => void;
  onQuickOrder: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

const SLIDE_DURATION_MS = 5000;

export function HeroSection({ onPreviewFlagship, onQuickOrder }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Canvas 60fps gold dust + prefers-reduced-motion sync
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];

    const createParticles = (w: number, h: number) => {
      const isNarrow = w < 640;
      const count = isNarrow ? 20 : 44;
      const list: Particle[] = [];
      for (let i = 0; i < count; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.12 - Math.random() * 0.24,
          radius: 0.7 + Math.random() * 1.4,
          alpha: 0.14 + Math.random() * 0.36,
        });
      }
      return list;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(216, 180, 103, ${p.alpha})`;
        ctx.fill();
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -8) {
          p.y = height + 8;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(216, 180, 103, ${p.alpha})`;
        ctx.fill();
      }
      animationFrameId = window.requestAnimationFrame(tick);
    };

    resize();

    if (motionQuery.matches) {
      drawStaticFrame();
    } else {
      animationFrameId = window.requestAnimationFrame(tick);
    }

    const handleResize = () => {
      resize();
      if (motionQuery.matches) {
        drawStaticFrame();
      }
    };

    const handleMotionChange = () => {
      setReducedMotion(motionQuery.matches);
      window.cancelAnimationFrame(animationFrameId);
      if (motionQuery.matches) {
        drawStaticFrame();
      } else {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  // Auto-advance 3-slide showcase every 5s (pauses on hover/touch/focus or reduced motion)
  useEffect(() => {
    if (isPaused || reducedMotion || HERO_SLIDES.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, reducedMotion, activeSlideIndex]);

  const currentSlide: HeroSlide = HERO_SLIDES[activeSlideIndex] ?? HERO_SLIDES[0];
  const hasVideo = Boolean(STORE_CONFIG.heroShowcaseVideoUrl.trim());

  const handleSlideAction = (slide: HeroSlide) => {
    if (slide.actionType === 'order-flagship') {
      onQuickOrder();
      return;
    }
    const targetId =
      slide.actionType === 'scroll-products' ? 'products' : 'services';
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleHeroTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setIsPaused(true);
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleHeroTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (start && touch && HERO_SLIDES.length > 1) {
      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;
      if (Math.abs(deltaX) > 36 && Math.abs(deltaX) > Math.abs(deltaY)) {
        setActiveSlideIndex((prev) =>
          deltaX < 0
            ? (prev + 1) % HERO_SLIDES.length
            : (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
        );
      }
    }
    setIsPaused(false);
  };

  const handleHeroTouchCancel = () => {
    touchStartRef.current = null;
    setIsPaused(false);
  };

  return (
    <section
      id="hero"
      onTouchStart={handleHeroTouchStart}
      onTouchEnd={handleHeroTouchEnd}
      onTouchCancel={handleHeroTouchCancel}
      className="relative overflow-hidden border-b border-white/10 bg-[#070709] pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 touch-pan-y"
    >
      {/* Full-Bleed Animated 3-Slide Hero Background (behind main headline & CTAs) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeSlideIndex;
          const isFailed = Boolean(failedImages[`bg-${slide.id}`]);
          if (isFailed) return null;

          return (
            <div
              key={`bg-${slide.id}`}
              className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={slide.imageUrl}
                alt=""
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({
                    ...prev,
                    [`bg-${slide.id}`]: true,
                  }))
                }
                className="h-full w-full object-cover animate-hero-pan"
              />
            </div>
          );
        })}

        {/* Smart Directional Contrast Scrim: 0.72 behind Arabic text, 0.28 on lighter edges/top */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 7, 9, 0.28) 0%, rgba(7, 7, 9, 0.72) 42%, rgba(7, 7, 9, 0.72) 100%)',
          }}
        />
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(7, 7, 9, 0.28) 0%, rgba(7, 7, 9, 0.45) 42%, rgba(7, 7, 9, 0.72) 72%, rgba(7, 7, 9, 0.72) 100%)',
          }}
        />
      </div>

      {/* Ambient Radial Gold/Bronze Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(216,180,103,0.16)_0%,rgba(182,141,64,0.05)_45%,transparent_70%)] blur-2xl animate-gold-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[-8%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(182,141,64,0.12)_0%,transparent_65%)] blur-2xl animate-gold-drift-alt"
      />

      {/* Lightweight 60fps Particle Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Right Column in RTL: Core Editorial Proposition */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="animate-gentle-float inline-block w-fit text-xs sm:text-sm font-medium text-[#D8B467] tracking-wide">
              ديجيتال بوكس · منتجات رقمية جاهزة وخدمات تنفيذ متخصصة
            </p>

            <h1 className="mt-4 font-display text-[clamp(2rem,4.2vw,3.35rem)] font-bold leading-[1.2] text-[#F5F3EE] [text-wrap:balance]">
              حزم رقمية متكاملة تُصنع لتعمل فوراً وتُقدّم بمعيار احترافي
            </h1>

            <p className="mt-5 max-w-xl text-base leading-[1.75] text-[#F5F3EE]/80">
              نوفر أدلة عملية وقوالب رقمية جاهزة بصيغتَي PDF وHTML التفاعلية مع معاينة عينة
              مجانية، إلى جانب خدمات رقمية مصغّرة محددة المدة والتسليم، وطلب مباشر ومنسق عبر
              واتساب دون تعقيد.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="#products"
                className="btn-sheen inline-flex items-center justify-center gap-2 rounded-lg bg-[#D8B467] px-5 py-3 text-sm font-bold text-[#070709] transition-colors duration-150 hover:bg-[#e5c57e] active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
              >
                <span>تصفح المنتجات الرقمية</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onPreviewFlagship}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D8B467]/40 bg-[#111116]/90 px-5 py-3 text-sm font-semibold text-[#F5F3EE] backdrop-blur-sm transition-colors duration-150 hover:border-[#D8B467] hover:text-[#D8B467] active:scale-[0.98] min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-[#D8B467]" aria-hidden="true" />
                <span>معاينة العينة المجانية</span>
              </button>
            </div>

            {/* Clean Unboxed Metadata Line (Zero-Pill Discipline) */}
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/15 pt-5 text-xs sm:text-sm text-[#F5F3EE]/75">
              <span>استلام فوري للمنتجات الجاهزة</span>
              <span aria-hidden="true" className="text-[#D8B467]">
                ·
              </span>
              <span>تحصيل محلي مرن دون اشتراط مقدم</span>
              <span aria-hidden="true" className="text-[#D8B467]">
                ·
              </span>
              <span>طلب مؤكد عبر واتساب</span>
            </div>
          </div>

          {/* Left Column in RTL: Cinematic 3-Slide Ken Burns Showcase + Controls */}
          <div className="flex flex-col lg:col-span-6">
            <div
              className="animate-gentle-float flex h-full flex-col gap-3"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onFocus={() => setIsPaused(true)}
              onBlur={() => setIsPaused(false)}
            >
              {/* Main Visual Viewport */}
              <div
                aria-roledescription="carousel"
                aria-label="عرض أبرز أقسام ديجيتال بوكس"
                className="relative flex flex-1 min-h-[260px] sm:min-h-[340px] flex-col justify-end overflow-hidden rounded-xl border border-white/15 bg-[#111116]"
              >
                {/* Video-Ready Slot when heroShowcaseVideoUrl is provided */}
                {hasVideo ? (
                  <video
                    src={STORE_CONFIG.heroShowcaseVideoUrl}
                    poster={STORE_CONFIG.heroShowcasePosterUrl}
                    muted
                    loop
                    playsInline
                    autoPlay
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <>
                    {/* Hidden-ready video tag with poster attribute ready for future video attachment */}
                    <video
                      muted
                      loop
                      playsInline
                      poster={STORE_CONFIG.heroShowcasePosterUrl}
                      aria-hidden="true"
                      className="sr-only"
                    />

                    {/* 3-Slide Fade + Ken Burns Layer Stack (opacity & transform only) */}
                    {HERO_SLIDES.map((slide, index) => {
                      const isActive = index === activeSlideIndex;
                      const isFailed = Boolean(failedImages[slide.id]);

                      return (
                        <div
                          key={slide.id}
                          aria-hidden={!isActive}
                          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                            isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
                          }`}
                        >
                          {isFailed ? (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16161D] via-[#111116] to-[#070709] p-6 text-center">
                              <Layers
                                className="h-10 w-10 text-[#D8B467]/75"
                                aria-hidden="true"
                              />
                              <span className="mt-2 font-display text-base font-semibold text-[#F5F3EE]">
                                {slide.title}
                              </span>
                            </div>
                          ) : (
                            <img
                              key={isActive ? `${slide.id}-active` : slide.id}
                              src={slide.imageUrl}
                              alt={slide.title}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [slide.id]: true,
                                }))
                              }
                              className={`h-full w-full object-cover ${
                                isActive && !reducedMotion ? 'animate-ken-burns' : ''
                              } ${isPaused ? 'animate-ken-burns-paused' : ''}`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </>
                )}

                {/* Measured Scrim for 4.5:1+ Text Contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-[#070709] via-[#070709]/55 to-transparent"
                />

                {/* Showcase Caption & Direct Slide Action */}
                <div className="relative z-10 flex flex-col gap-3 p-5 sm:p-6 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#D8B467]">
                      {currentSlide.tag}
                    </div>
                    <p className="mt-1 font-display text-base sm:text-lg font-bold text-[#F5F3EE]">
                      {currentSlide.title}
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#A19D94]">
                      {currentSlide.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSlideAction(currentSlide)}
                    className="btn-sheen inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#D8B467] px-4 py-2 text-xs sm:text-sm font-bold text-[#070709] transition-colors hover:bg-[#e5c57e] active:scale-[0.98] min-h-[40px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467]"
                  >
                    <span>{currentSlide.actionLabel}</span>
                    {currentSlide.actionType === 'order-flagship' ? (
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Golden Navigation Dots + Thin Cycle Progress Bar */}
              {!hasVideo && (
                <div className="flex items-center justify-between gap-4 px-1">
                  <div
                    role="tablist"
                    aria-label="اختيار مشهد العرض"
                    className="flex items-center gap-2 shrink-0"
                  >
                    {HERO_SLIDES.map((slide, index) => {
                      const isActive = index === activeSlideIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`عرض المشهد ${index + 1}: ${slide.title}`}
                          onClick={() => setActiveSlideIndex(index)}
                          className="group flex h-7 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B467] rounded-sm"
                        >
                          <span
                            className={`block h-2 rounded-full transition-transform duration-300 ${
                              isActive
                                ? 'w-6 bg-[#D8B467] scale-100'
                                : 'w-2 bg-[#D8B467]/35 group-hover:bg-[#D8B467]/70'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Thin Time Progress Bar (transform: scaleX only) */}
                  <div
                    aria-hidden="true"
                    className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/10"
                  >
                    <div
                      key={`progress-${activeSlideIndex}`}
                      className={`h-full w-full bg-gradient-to-l from-[#D8B467] to-[#B68D40] ${
                        reducedMotion ? 'scale-x-100' : 'animate-slide-progress'
                      } ${isPaused ? 'animate-slide-progress-paused' : ''}`}
                    />
                  </div>

                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-[#A19D94] tabular-nums shrink-0"
                  >
                    0{activeSlideIndex + 1} / 0{HERO_SLIDES.length}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
