import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { TESTIMONIALS_DATA } from '../data/basketsData';

const GAP = 32; // gap-8 = 2rem = 32px

export default function Testimonials({ items = TESTIMONIALS_DATA }) {
  const list = items && items.length > 0 ? items : TESTIMONIALS_DATA;
  const N = list.length;
  const LOOP_ITEMS = [...list, ...list, ...list];

  const [index, setIndex] = useState(N);
  const [animate, setAnimate] = useState(true);
  const [step, setStep] = useState(0);

  const firstItemRef = useRef(null);
  const lockedRef = useRef(false);

  // Reinicia o índice caso a lista de depoimentos mude dinamicamente
  useEffect(() => {
    setAnimate(false);
    setIndex(list.length);
  }, [list.length]);

  const measure = useCallback(() => {
    if (firstItemRef.current) {
      setStep(firstItemRef.current.offsetWidth + GAP);
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, list]);

  const move = useCallback((direction) => {
    if (lockedRef.current || N <= 1) return;
    lockedRef.current = true;
    setAnimate(true);
    setIndex((prev) => prev + direction);
  }, [N]);

  const nextSlide = useCallback(() => move(1), [move]);
  const prevSlide = useCallback(() => move(-1), [move]);

  const goTo = (target) => {
    const realTarget = N + target;
    if (lockedRef.current || realTarget === index) return;
    lockedRef.current = true;
    setAnimate(true);
    setIndex(realTarget);
  };

  useEffect(() => {
    if (N <= 1) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide, N]);

  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget) return;

    if (index >= N * 2) {
      setAnimate(false);
      setIndex(index - N);
    } else if (index < N) {
      setAnimate(false);
      setIndex(index + N);
    }
    lockedRef.current = false;
  };

  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimate(true));
    });
    return () => cancelAnimationFrame(id);
  }, [animate]);

  const activeDot = ((index % N) + N) % N;

  return (
    <section id="depoimentos" className="py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <h2 className="text-3xl sm:text-4xl font-serif text-[#4A3B32]">Palavras de Carinho</h2>
        <p className="text-[#6B5B52] font-light">O que nossos clientes dizem sobre nossas experiências.</p>
      </div>

      <div className="max-w-3xl mx-auto overflow-hidden">
        <div
          className={`flex gap-8 ${animate ? 'transition-transform duration-700 ease-in-out' : ''}`}
          style={{ transform: `translateX(-${index * step}px)` }}
          onTransitionEnd={handleTransitionEnd}
        >
          {LOOP_ITEMS.map((item, idx) => (
            <div
              key={`${item.id || item.author}-${idx}`}
              ref={idx === 0 ? firstItemRef : null}
              className="w-full shrink-0 bg-white p-8 sm:p-14 rounded-3xl border border-[#EBE3DC] shadow-sm text-center"
            >
              <div className="flex justify-center text-[#D4A373] mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>

              <p className="text-lg sm:text-xl text-[#6B5B52] italic font-light leading-relaxed min-h-[90px] flex items-center justify-center">
                "{item.quote}"
              </p>

              <div className="mt-6 font-serif font-bold text-[#5C4033] text-base tracking-wide">
                — {item.author}
              </div>
            </div>
          ))}
        </div>
      </div>

      {N > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={prevSlide}
            className="bg-white hover:bg-[#F4EFEA] text-[#5C4033] p-3 rounded-full border border-[#EBE3DC] shadow-sm transition-colors cursor-pointer"
            aria-label="Depoimento anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            {list.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goTo(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  activeDot === idx ? 'bg-[#D4A373] w-6' : 'bg-gray-300 w-2.5'
                }`}
                aria-label={`Ir para depoimento ${idx + 1}`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            className="bg-white hover:bg-[#F4EFEA] text-[#5C4033] p-3 rounded-full border border-[#EBE3DC] shadow-sm transition-colors cursor-pointer"
            aria-label="Próximo depoimento"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );
}