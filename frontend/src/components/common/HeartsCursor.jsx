import { useEffect } from 'react';
import { PALETTE } from '../../data/assets';

const HEART_COLORS = [PALETTE.lila, PALETTE.terra, PALETTE.salvia, PALETTE.lila, PALETTE.ocre];

export function HeartsCursor() {
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
      return undefined;
    }

    let lastX = 0;
    let lastY = 0;
    let colorIdx = 0;
    const activeTimers = new Set();

    const handleMove = (e) => {
      const distance = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (distance < 16) return;
      lastX = e.clientX;
      lastY = e.clientY;

      const span = document.createElement('span');
      span.className = 'heart';
      const size = 9 + Math.random() * 10;
      const rot = (Math.random() * 40 - 20).toFixed(0);
      const dx = (Math.random() * 30 - 15).toFixed(0);
      const color = HEART_COLORS[colorIdx++ % HEART_COLORS.length];

      span.style.cssText = `left:${lastX}px;top:${lastY}px;width:${size}px;height:${size}px;--rot:${rot}deg;--dx:${dx}px`;

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('fill', color);
      path.setAttribute(
        'd',
        'M12 20.5c-4.3-2.8-9-6.6-8.8-11 .1-2.7 2.2-4.7 4.6-4.6 1.8 0 3.3 1.1 4.2 2.8.9-1.7 2.5-2.8 4.3-2.8 2.6 0 4.6 2.1 4.5 4.7-.1 4.4-4.5 8.1-8.8 10.9z'
      );
      svg.appendChild(path);
      span.appendChild(svg);
      document.body.appendChild(span);

      const timer = window.setTimeout(() => {
        span.remove();
        activeTimers.delete(timer);
      }, 1000);
      activeTimers.add(timer);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      activeTimers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return null;
}
