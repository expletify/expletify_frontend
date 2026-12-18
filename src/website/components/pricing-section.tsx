import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Check, Minus, ChevronLeft, ChevronRight } from 'lucide-react';

const plans = [
  {
    id: 'free',
    name: 'Free',
    monthlyPrice: '₹0',
    annualPrice: '₹0',
    description: 'Perfect for individuals getting started.',
    cta: 'Get Started Free',
    popular: false,
    features: [
      { text: '1 profile', included: true },
      { text: 'Effective price/document', included: true },
      { text: 'Document data extraction', included: true },
      { text: 'Automatic field mapping', included: true },
      { text: 'All supported document types', included: true },
      { text: 'Works on supported websites', included: true },
      { text: 'Complete Expletify functionality', included: true },
      { text: 'No Feature restrictions', included: true },
      { text: 'Business support', included: false },
      { text: 'Custom billing / invoice', included: false },
    ],
  },
  {
    id: 'basic',
    name: 'Basic',
    monthlyPrice: '₹199',
    annualPrice: '₹XX',
    description: 'For power users who fill forms daily.',
    cta: 'Buy Credits',
    popular: false,
    features: [
      { text: '40 Document Credits', included: true },
      { text: '₹4.98 Effective price/document', included: true },
      { text: 'Document data extraction', included: true },
      { text: 'Automatic field mapping', included: true },
      { text: 'All supported document types', included: true },
      { text: 'Works on supported websites', included: true },
      { text: 'Complete Expletify functionality', included: true },
      { text: 'No Feature restrictions', included: true },
      { text: 'Business support', included: false },
      { text: 'Custom billing / invoice', included: false },
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: '₹499',
    annualPrice: '₹XX',
    description: 'For growing users needing extra flexibility.',
    cta: 'Buy Credits',
    popular: true,
    features: [
      { text: '100 Document Credits', included: true },
      { text: '₹4.49 Effective price/document', included: true },
      { text: 'Document data extraction', included: true },
      { text: 'Automatic field mapping', included: true },
      { text: 'All supported document types', included: true },
      { text: 'Works on supported websites', included: true },
      { text: 'Complete Expletify functionality', included: true },
      { text: 'No Feature restrictions', included: true },
      { text: 'Business support', included: false },
      { text: 'Custom billing / invoice', included: false },
    ],
  },
  {
    id: 'popular',
    name: 'Popular',
    monthlyPrice: '₹1999',
    annualPrice: '₹XX',
    description: 'For teams and power users.',
    cta: 'Buy Credits',
    popular: false,
    features: [
      { text: '500 Document Credits', included: true },
      { text: '₹4.00 Effective price/document', included: true },
      { text: 'Document data extraction', included: true },
      { text: 'Automatic field mapping', included: true },
      { text: 'All supported document types', included: true },
      { text: 'Works on supported websites', included: true },
      { text: 'Complete Expletify functionality', included: true },
      { text: 'No Feature restrictions', included: true },
      { text: 'Business support', included: false },
      { text: 'Custom billing / invoice', included: false },
    ],
  },
  {
    id: 'business',
    name: 'Business',
    monthlyPrice: 'Custom Pricing',
    annualPrice: '₹XX',
    description: 'For teams and enterprise power users.',
    cta: 'Contact Us',
    popular: false,
    features: [
      { text: 'Custom Volume Document Credits', included: true },
      { text: 'Volume pricing Effective price/document', included: true },
      { text: 'Document data extraction', included: true },
      { text: 'All supported document types', included: true },
      { text: 'Works on supported websites', included: true },
      { text: 'Complete Expletify functionality', included: true },
      { text: 'No Feature restrictions', included: true },
      { text: 'Business support', included: true },
      { text: 'Custom billing / invoice', included: true },
    ],
  },
];

function Pricing() {
  const navigate = useNavigate();
  const [annual, setAnnual] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('starter');
  const ref = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Mouse drag-to-scroll state
  const isDragging = useRef(false);
  const hasDragged = useRef(false);
  const startX = useRef(0);
  const scrollLeftStart = useRef(0);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      checkScroll();
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      return () => {
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const cardWidth = 350; // approximate scroll distance (1 card + gap)
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -cardWidth : cardWidth,
        behavior: 'smooth',
      });
    }
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    isDragging.current = true;
    hasDragged.current = false;
    startX.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeftStart.current = scrollRef.current.scrollLeft;
  };

  const onMouseLeave = () => {
    isDragging.current = false;
  };

  const onMouseUp = () => {
    isDragging.current = false;
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    if (Math.abs(walk) > 5) {
      hasDragged.current = true;
    }
    scrollRef.current.scrollLeft = scrollLeftStart.current - walk;
  };

  return (
    <section id="pricing" className="bg-dc-surface-2 py-24 px-4 overflow-hidden" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">Pricing</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Simple, transparent pricing.
          </h2>
        </motion.div>

        {/* Scrollable container wrapper */}
        <div className="relative group">
          {/* Desktop Left Scroll Arrow */}
          {canScrollLeft && (
            <button
              onClick={() => handleScroll('left')}
              className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-dc-surface/90 backdrop-blur-md border border-dc-border shadow-xl items-center justify-center text-dc-text hover:bg-dc-surface-3 hover:scale-105 active:scale-95 transition-all focus:outline-none"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Desktop Right Scroll Arrow */}
          {canScrollRight && (
            <button
              onClick={() => handleScroll('right')}
              className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-dc-surface/90 backdrop-blur-md border border-dc-border shadow-xl items-center justify-center text-dc-text hover:bg-dc-surface-3 hover:scale-105 active:scale-95 transition-all focus:outline-none"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {/* Plan cards horizontal scroll track */}
          <div
            ref={scrollRef}
            onMouseDown={onMouseDown}
            onMouseLeave={onMouseLeave}
            onMouseUp={onMouseUp}
            onMouseMove={onMouseMove}
            className="flex gap-6 overflow-x-auto pt-6 pb-6 px-2 sm:px-4 scroll-smooth snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {plans.map((plan, i) => {
              const isSelected = selectedPlanId === plan.id;

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 32 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  onClick={() => {
                    if (!hasDragged.current) {
                      setSelectedPlanId(plan.id);
                    }
                  }}
                  className={`relative bg-dc-surface rounded-2xl border p-8 flex flex-col transition-all duration-300 w-[290px] sm:w-[320px] md:w-[350px] shrink-0 snap-start cursor-pointer ${isSelected
                    ? 'border-dc-accent shadow-[0_0_40px_rgba(99,102,241,0.25)] ring-2 ring-dc-accent scale-[1.02]'
                    : 'border-dc-border hover:border-dc-faint hover:shadow-md'
                    }`}
                >
                  {/* Floating Badge */}
                  {isSelected ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <span className="px-4 py-1 rounded-full bg-gradient-to-r from-dc-accent to-dc-accent-2 text-white text-xs font-semibold shadow-lg whitespace-nowrap flex items-center gap-1.5">
                        <Check className="w-3 h-3" /> Selected Plan
                      </span>
                    </div>
                  ) : plan.popular ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <span className="px-4 py-1 rounded-full bg-dc-surface border border-dc-border text-dc-muted text-xs font-semibold shadow-sm whitespace-nowrap">
                        Most Popular
                      </span>
                    </div>
                  ) : null}

                  <div className="mb-6">
                    <h3 className="text-dc-text font-bold text-lg mb-1">{plan.name}</h3>
                    <p className="text-dc-muted text-sm min-h-[40px] leading-relaxed">{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black text-dc-text">
                        {annual ? plan.annualPrice : plan.monthlyPrice}
                      </span>
                      {/* <span className="text-dc-muted text-sm"></span> */}
                    </div>
                    {annual && plan.id !== 'free' && (
                      <p className="text-dc-green text-xs mt-1">Billed annually</p>
                    )}
                  </div>

                  <ul className="space-y-3 flex-1 mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature.text} className="flex items-center gap-3">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${feature.included
                            ? 'bg-dc-green/15 border border-dc-green/30'
                            : 'bg-dc-surface-2 border border-dc-border'
                            }`}
                        >
                          {feature.included ? (
                            <Check className="w-2.5 h-2.5 text-dc-green" />
                          ) : (
                            <Minus className="w-2.5 h-2.5 text-dc-faint" />
                          )}
                        </div>
                        <span className={`text-sm ${feature.included ? 'text-dc-muted' : 'text-dc-faint'}`}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Action / Select Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (hasDragged.current) return;
                      setSelectedPlanId(plan.id);
                      navigate('/sign-up', { state: { selectedPlan: plan.id, planName: plan.name } });

                    }}
                    className={`w-full py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${isSelected
                      ? 'bg-gradient-to-r from-dc-accent to-dc-accent-2 text-white shadow-[0_0_24px_rgba(99,102,241,0.35)] hover:shadow-[0_0_32px_rgba(99,102,241,0.5)] scale-[1.01]'
                      : 'border border-dc-border text-dc-muted hover:text-dc-text hover:border-dc-faint'
                      }`}
                    id={`pricing-cta-${plan.id}`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>{plan.cta}</span>
                      </>
                    ) : (
                      <span>{plan.cta}</span>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Mobile swipe and tap navigation indicator */}
          <div className="flex items-center justify-between px-2 mt-4 md:hidden">
            <button
              onClick={() => handleScroll('left')}
              disabled={!canScrollLeft}
              className="p-2 rounded-lg bg-dc-surface border border-dc-border text-dc-text disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-dc-muted">
              Swipe to explore plans ({plans.length})
            </span>
            <button
              onClick={() => handleScroll('right')}
              disabled={!canScrollRight}
              className="p-2 rounded-lg bg-dc-surface border border-dc-border text-dc-text disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export { Pricing };
