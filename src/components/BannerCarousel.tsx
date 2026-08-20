import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Copy, Check, Sparkles } from 'lucide-react';
import { BANNER_SLIDES } from '../data/mockData';
import { useCart } from '../context/CartContext';

interface BannerCarouselProps {
  onSelectCategory: (cat: string) => void;
  onOpenCustomBuilder: () => void;
}

export const BannerCarousel: React.FC<BannerCarouselProps> = ({
  onSelectCategory,
  onOpenCustomBuilder,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const { applyPromoCode, setToastMessage } = useCart();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    applyPromoCode(code);
    setToastMessage(`Промокод «${code}» скопирован и применен к заказу!`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const currentSlide = BANNER_SLIDES[currentIndex];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <div className="relative rounded-3xl overflow-hidden shadow-lg bg-slate-900 min-h-[220px] sm:min-h-[260px] md:min-h-[300px] flex items-center border border-slate-200/50">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4 }}
            className={`absolute inset-0 bg-gradient-to-r ${currentSlide.bgGradient} flex items-center justify-between overflow-hidden`}
          >
            {/* Background pattern & overlay */}
            <div className="absolute inset-0 bg-black/25 backdrop-blur-[1px]" />
            <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-35 mix-blend-overlay pointer-events-none">
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Content text */}
            <div className="relative z-10 px-6 sm:px-12 py-8 max-w-xl text-white">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-white mb-3 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentSlide.badge}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight text-white mb-2">
                {currentSlide.title}
              </h2>

              <p className="text-white/90 text-sm sm:text-base font-medium mb-6">
                {currentSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onSelectCategory(currentSlide.categoryTarget)}
                  className="px-5 py-2.5 bg-white text-slate-900 hover:bg-slate-100 active:scale-95 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                  id={`banner-cta-${currentSlide.id}`}
                >
                  {currentSlide.ctaText}
                </button>

                {currentSlide.codeToCopy && (
                  <button
                    onClick={() => handleCopyCode(currentSlide.codeToCopy!)}
                    className="px-4 py-2.5 bg-black/40 hover:bg-black/60 text-white rounded-xl font-semibold text-xs flex items-center gap-2 backdrop-blur-md border border-white/20 transition-all cursor-pointer"
                    id={`banner-copy-${currentSlide.id}`}
                  >
                    <span>Промокод: <strong className="text-yellow-300 font-mono">{currentSlide.codeToCopy}</strong></span>
                    {copiedCode === currentSlide.codeToCopy ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-white/70" />
                    )}
                  </button>
                )}

                <button
                  onClick={onOpenCustomBuilder}
                  className="hidden md:inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white rounded-xl font-medium text-xs backdrop-blur-md transition-all cursor-pointer border border-white/10"
                  id="banner-builder-shortcut"
                >
                  <span>✨ Собрать свою пиццу</span>
                </button>
              </div>
            </div>

            {/* Right side floating hero image */}
            <div className="hidden sm:block relative z-10 mr-8 lg:mr-16 shrink-0">
              <motion.div
                initial={{ rotate: -5, y: 10 }}
                animate={{ rotate: 0, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-48 h-48 md:w-60 md:h-60 rounded-full p-2 bg-white/10 backdrop-blur-md shadow-2xl border border-white/20 overflow-hidden"
              >
                <img
                  src={currentSlide.image}
                  alt="Pizza"
                  className="w-full h-full object-cover rounded-full shadow-inner transform hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel controls */}
        <button
          onClick={() => setCurrentIndex((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length)}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors"
          id="banner-prev-btn"
          aria-label="Предыдущий слайд"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => setCurrentIndex((prev) => (prev + 1) % BANNER_SLIDES.length)}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md transition-colors"
          id="banner-next-btn"
          aria-label="Следующий слайд"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
          {BANNER_SLIDES.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                currentIndex === index ? 'w-6 bg-white' : 'w-2 bg-white/40'
              }`}
              aria-label={`Перейти к слайду ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
