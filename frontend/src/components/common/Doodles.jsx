// Íconos doodle y decoraciones vectoriales fieles a front.html

export function WatercolorFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="2" result="t" />
          <feColorMatrix in="t" values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 -1.1 .5" result="tt" />
          <feComposite in="tt" in2="d" operator="in" result="g" />
          <feMerge>
            <feMergeNode in="d" />
            <feMergeNode in="g" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

export function WaveDivider({ position = 'bottom' }) {
  return (
    <div className={`wave ${position === 'top' ? 'abs-top' : 'abs-bottom'}`} aria-hidden="true">
      <svg viewBox="0 0 1440 46" preserveAspectRatio="none">
        <path
          style={{ fill: 'var(--bg)' }}
          d="M0,22 C180,0 360,0 540,22 C720,44 900,44 1080,22 C1260,0 1350,6 1440,18 L1440,46 L0,46 Z"
        />
      </svg>
    </div>
  );
}

export function BurgerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M4 7.2c5-.6 11-.4 16 0M4 12.1c4.5-.3 10.5.2 16-.1M4 17c5.5.4 11 .1 16-.2" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M10.6 4.3c3.6-.2 6.2 2.5 6.1 5.9-.1 3.4-2.8 6-6.2 5.9-3.4-.1-5.9-2.8-5.8-6.1.1-3.1 2.6-5.6 5.9-5.7z" />
      <path d="M15.4 15.2l4.6 4.7" />
    </svg>
  );
}

export function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M12 19.5c-4-2.6-8.2-6-8-10 .1-2.4 2-4.2 4.2-4.1 1.6 0 3 1 3.8 2.5.8-1.5 2.2-2.5 3.9-2.5 2.3 0 4.1 1.9 4.1 4.2-.1 4-4.1 7.3-8 9.9z" />
    </svg>
  );
}

export function SolidHeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 20c-4-2.6-8.4-6.1-8.2-10.2.1-2.5 2-4.3 4.3-4.2 1.7 0 3.1 1 3.9 2.6.8-1.6 2.3-2.6 4-2.6 2.4 0 4.2 2 4.2 4.3-.1 4.1-4.2 7.5-8.2 10.1z"
      />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M5.2 8.3l13.4-.1.9 11.6c0 .5-.4.9-.9.9l-13.5.1c-.5 0-.9-.4-.9-1z" />
      <path d="M8.6 10.5V7.4c0-2 1.5-3.6 3.4-3.6s3.4 1.6 3.4 3.6v3.1" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M6 6.3c4 3.8 8 7.6 12 11.4M18 6c-4 4-8 8-12 12" />
    </svg>
  );
}

export function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M14.5 5.5c-2.3 2.2-4.4 4.3-6.4 6.5 2 2.2 4.1 4.3 6.4 6.5" />
    </svg>
  );
}

export function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M9.5 5.5c2.3 2.2 4.4 4.3 6.4 6.5-2 2.2-4.1 4.3-6.4 6.5" />
    </svg>
  );
}

export function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <rect x="3.5" y="3.6" width="17" height="16.8" rx="5" />
      <circle cx="12" cy="12" r="3.9" />
      <circle cx="17" cy="7" r=".6" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M4.6 19.4l1.2-3.6C5 14.6 4.6 13.3 4.6 12c0-4.2 3.3-7.5 7.4-7.5s7.4 3.3 7.4 7.5-3.3 7.5-7.4 7.5c-1.4 0-2.6-.4-3.7-1z" />
      <path d="M9.3 9.4c.2 2.4 2.6 4.9 5.3 5.2" />
    </svg>
  );
}

export function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2.5c.8 4.6 3 6.8 7.6 7.6-4.6.8-6.8 3-7.6 7.6-.8-4.6-3-6.8-7.6-7.6 4.6-.8 6.8-3 7.6-7.6z"
      />
    </svg>
  );
}

export function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#fff" d="M12 4c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6z" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="dd" aria-hidden="true">
      <path d="M5 12.6c1.6 1.4 3 2.9 4.3 4.6 2.8-4.3 5.8-7.9 9.7-11" />
    </svg>
  );
}
