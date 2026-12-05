import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../../data/assets';
import { ChevronLeftIcon, ChevronRightIcon, WaveDivider } from '../common/Doodles';

const DEFAULT_SLIDES = [
  {
    id: 'slide-1',
    img: ASSETS.banners.hero1,
    cat: 'all',
    alt: 'Pequeños momentos, grandes recuerdos. Accesorios, juguetes y prendas para acompañar cada etapa.',
  },
  {
    id: 'slide-2',
    img: ASSETS.banners.hero2,
    cat: 'Lactancia',
    alt: 'Lo esencial para vos. Descubrí nuestra selección de esenciales maternales.',
  },
];

export function HeroCarousel({ slides = DEFAULT_SLIDES, onSelectCategory }) {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef(null);

  const goTo = useCallback(
    (index) => {
      setCurrent((index + slides.length) % slides.length);
    },
    [slides.length]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [current, slides.length]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      goTo(current + (dx < 0 ? 1 : -1));
    }
    touchStartX.current = null;
  };

  return (
    <section
      className="hero"
      id="hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="slides" style={{ transform: `translateX(-${current * 100}%)` }}>
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`slide ${idx === current ? 'active' : ''}`}
            onClick={() => onSelectCategory?.(slide.cat)}
          >
            <img src={slide.img} alt={slide.alt} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="hero-arrow prev"
        aria-label="Anterior"
        onClick={() => goTo(current - 1)}
      >
        <ChevronLeftIcon />
      </button>

      <button
        type="button"
        className="hero-arrow next"
        aria-label="Siguiente"
        onClick={() => goTo(current + 1)}
      >
        <ChevronRightIcon />
      </button>

      <div className="dots">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            className={idx === current ? 'on' : ''}
            onClick={() => goTo(idx)}
          />
        ))}
      </div>

      <WaveDivider position="bottom" />
    </section>
  );
}
