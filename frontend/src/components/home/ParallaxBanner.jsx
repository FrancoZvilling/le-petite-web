import { useEffect, useRef } from 'react';
import { ASSETS } from '../../data/assets';
import { WaveDivider } from '../common/Doodles';

export function ParallaxBanner({ onSelectCategory }) {
  const sectionRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const updateParallax = () => {
      const sec = sectionRef.current;
      const img = imgRef.current;
      if (!sec || !img) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (vh - rect.top) / (vh + rect.height);
        img.style.transform = `translate3d(0,${(progress - 0.5) * 30}%,0)`;
      }
    };

    const handleScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      className="para"
      ref={sectionRef}
      aria-label="Tiempo de jugar — ver juguetes"
      onClick={() => onSelectCategory?.('Juguetes')}
    >
      <WaveDivider position="top" />
      <img
        ref={imgRef}
        src={ASSETS.banners.parallaxJuguetes}
        alt="Tiempo de jugar. Juguetes para descubrir, imaginar y disfrutar."
      />
    </section>
  );
}
