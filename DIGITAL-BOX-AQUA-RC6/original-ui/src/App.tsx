import { useEffect, useState } from 'react';
import { Footer } from '@/src/components/Footer';
import { HeroSection } from '@/src/components/HeroSection';
import { HowToOrderSection } from '@/src/components/HowToOrderSection';
import { Navbar } from '@/src/components/Navbar';
import { ProductDetailsModal } from '@/src/components/ProductDetailsModal';
import { ProductsSection } from '@/src/components/ProductsSection';
import { OrderSelection, QuickOrderModal } from '@/src/components/QuickOrderModal';
import { SampleReaderModal } from '@/src/components/SampleReaderModal';
import { ServiceDetailsModal } from '@/src/components/ServiceDetailsModal';
import { ServicesSection } from '@/src/components/ServicesSection';
import {
  DIGITAL_PRODUCTS,
  DigitalProduct,
  DigitalService,
} from '@/src/data/catalog';

export default function App() {
  const [detailsProduct, setDetailsProduct] = useState<DigitalProduct | null>(null);
  const [sampleProduct, setSampleProduct] = useState<DigitalProduct | null>(null);
  const [detailsService, setDetailsService] = useState<DigitalService | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderSelection, setOrderSelection] = useState<OrderSelection | null>(null);

  const flagshipProduct = DIGITAL_PRODUCTS[0] ?? null;

  useEffect(() => {
    const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motionReduced || typeof IntersectionObserver === 'undefined') return;

    const revealTargets = Array.from(
      document.querySelectorAll<HTMLElement>('.reveal-section, .reveal-grid')
    );
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add('reveal-pending');
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealTargets.forEach((el) => {
      if (el.classList.contains('reveal-pending')) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  const openOrderForProduct = (product: DigitalProduct) => {
    setOrderSelection({ type: 'product', id: product.id });
    setOrderOpen(true);
  };

  const openOrderForService = (service: DigitalService) => {
    setOrderSelection({ type: 'service', id: service.id });
    setOrderOpen(true);
  };

  const openGeneralOrder = () => {
    setOrderSelection(
      flagshipProduct ? { type: 'product', id: flagshipProduct.id } : null
    );
    setOrderOpen(true);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#070709] text-[#F5F3EE] overflow-x-hidden">
      <Navbar onOpenQuickOrder={openGeneralOrder} />

      <main>
        <HeroSection
          onPreviewFlagship={() => {
            if (flagshipProduct) setSampleProduct(flagshipProduct);
          }}
          onQuickOrder={() => {
            if (flagshipProduct) openOrderForProduct(flagshipProduct);
            else openGeneralOrder();
          }}
        />

        <ProductsSection
          onSelectProductDetails={(product) => setDetailsProduct(product)}
          onPreviewProductSample={(product) => setSampleProduct(product)}
          onOrderProduct={openOrderForProduct}
        />

        <ServicesSection
          onSelectServiceDetails={(service) => setDetailsService(service)}
          onOrderService={openOrderForService}
        />

        <HowToOrderSection onOpenQuickOrder={openGeneralOrder} />
      </main>

      <Footer />

      <ProductDetailsModal
        product={detailsProduct}
        onClose={() => setDetailsProduct(null)}
        onOpenSample={(product) => setSampleProduct(product)}
        onOrderProduct={openOrderForProduct}
      />

      <SampleReaderModal
        product={sampleProduct}
        onClose={() => setSampleProduct(null)}
        onOrderProduct={openOrderForProduct}
      />

      <ServiceDetailsModal
        service={detailsService}
        onClose={() => setDetailsService(null)}
        onOrderService={openOrderForService}
      />

      <QuickOrderModal
        isOpen={orderOpen}
        initialSelection={orderSelection}
        onClose={() => setOrderOpen(false)}
      />
    </div>
  );
}
