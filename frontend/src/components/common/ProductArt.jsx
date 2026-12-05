// Ilustraciones SVG acuarela de respaldo fieles a front.html (render seguro en JSX sin innerHTML)

export function ProductArt({ type = 'body', accent = '#B79AB3', className = '' }) {
  return (
    <svg className={`art ${className}`.trim()} viewBox="0 0 100 100" aria-hidden="true">
      {type === 'body' && (
        <>
          <path className="f" fill={accent} d="M36 24q14 9 28 0l14 9-5 10-6-3v28q0 10-10 12l-2 6H43l-2-6q-10-2-10-12V40l-6 3-5-10z" />
          <path className="s" d="M36 22q14 10 28 0l15 9.5-5.6 11-6.2-3.3V70q0 10-10 12l-1.8 6.2H44.6L42.8 82Q32.4 80 32.4 70V39.2L26.4 42.5 20.8 31.4z" />
          <circle className="s" cx="50" cy="48" r="1.4" />
          <circle className="s" cx="50" cy="58" r="1.4" />
          <circle className="s" cx="50" cy="68" r="1.4" />
        </>
      )}

      {type === 'hat' && (
        <>
          <path className="f" fill={accent} d="M28 64q1-32 22-33 21 1 22 33z" />
          <path className="s" d="M27.5 63.5Q29 31.5 50 30.5q21 1 22.5 33" />
          <path className="s" d="M22 63q28 10 56 0" />
          <circle className="s" cx="50" cy="25" r="5" />
          <path className="s" d="M31 66q-2 10-6 16M69 66q2 10 6 16" />
          <path className="s" d="M36 48q14-4 28 0" strokeDasharray="2 4" />
        </>
      )}

      {type === 'bib' && (
        <>
          <path className="f" fill={accent} d="M31 30q19-12 38 0 15 20 0 42-19 16-38 0-15-22 0-42z" />
          <path className="s" d="M30.5 29.5Q50 17 69.5 29.5 85 50 70 72 50 88 30 72 15.5 50 30.5 29.5z" />
          <path className="s" d="M40 29q10 13 20 0" />
          <path className="s" d="M50 66c-5-3-9-7-8.6-10.5.3-2.5 3.6-3.6 5.6-1.6l3 2.6 3-2.6c2-2 5.4-.9 5.6 1.6.3 3.5-3.6 7.5-8.6 10.5z" />
        </>
      )}

      {type === 'bottle' && (
        <>
          <path className="f" fill={accent} d="M40 40h20v38q0 6-6 6h-8q-6 0-6-6z" />
          <path className="s" d="M39.5 39h21v39.5c0 4-2.5 6.3-6.3 6.3h-8.4c-3.8 0-6.3-2.3-6.3-6.3z" />
          <path className="s" d="M37.5 33.5h25v5.5h-25z" />
          <path className="s" d="M44 33.3c0-6 2-12 6-14.3 4 2.3 6 8.3 6 14.3" />
          <path className="s" d="M54 50h4M54 58h4M54 66h4" />
        </>
      )}

      {type === 'rattle' && (
        <>
          <circle className="f" fill={accent} cx="50" cy="36" r="16" />
          <circle className="s" cx="50" cy="36" r="16.5" />
          <path className="s" d="M50 52.5v22" />
          <circle className="s" cx="50" cy="81" r="6.5" />
          <path className="s" d="M42 32q8-6 16 0M42 40q8 6 16 0" />
          <path className="s" d="M74 22l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM24 56l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" />
        </>
      )}

      {type === 'teddy' && (
        <>
          <ellipse className="f" fill={accent} cx="50" cy="70" rx="18" ry="15" />
          <circle className="s" cx="35.5" cy="27.5" r="6" />
          <circle className="s" cx="64.5" cy="27.5" r="6" />
          <circle className="s" cx="50" cy="40" r="15.5" />
          <ellipse className="s" cx="50" cy="70" rx="18.5" ry="15.5" />
          <circle cx="44.5" cy="37.5" r="1.4" fill="currentColor" />
          <circle cx="55.5" cy="37.5" r="1.4" fill="currentColor" />
          <path className="s" d="M47 45q3 3 6 0" />
          <path className="s" d="M32 62q-6 2-6 8M68 62q6 2 6 8" />
        </>
      )}

      {type === 'socks' && (
        <>
          <path className="f" fill={accent} d="M30 22h14v30q0 6 6 10l4 4q4 6-2 10-6 3-12-2l-8-8q-4-4-2-10z" />
          <path className="s" d="M29.5 21.5h14.5v30.5q0 5.5 5.8 9.6l4.5 4.4q4.2 6.2-2 10.2-6 3-12.2-2.2l-8.2-8q-4-4.3-2.4-10.3z" />
          <path className="s" d="M29.5 28h14.5" />
          <path className="s" d="M56 18.5h14.5V49q0 5.5 5.8 9.6l4.5 4.4q4.2 6.2-2 10.2-6 3-12.2-2.2l-8.2-8Q54.4 58.7 56 52.7z" />
          <path className="s" d="M56 25h14.5" />
        </>
      )}

      {type === 'blanket' && (
        <>
          <rect className="f" fill={accent} x="23" y="25" width="54" height="50" rx="7" />
          <rect className="s" x="22.5" y="24.5" width="55" height="51" rx="7" />
          <path className="s" d="M30 38q5-4 10 0t10 0 10 0 10 0M30 50q5-4 10 0t10 0 10 0 10 0M30 62q5-4 10 0t10 0 10 0 10 0" />
          <path className="s" d="M28 75.5v5M36 75.5v5M44 75.5v5M52 75.5v5M60 75.5v5M68 75.5v5" />
        </>
      )}

      {type === 'dress' && (
        <>
          <path className="f" fill={accent} d="M39 36h22l15 42q-26 9-52 0z" />
          <path className="s" d="M40.5 21.5l2 6q7.5 4 15 0l2-6M42 27.5l-3.6 9L24 78q26 9.5 52 0L61.6 36.5 58 27.5" />
          <path className="s" d="M38.4 36.5q11.6 4 23.2 0" />
          <path className="s" d="M34 62q4 3 8 0t8 0 8 0 8 0" />
        </>
      )}

      {type === 'cardigan' && (
        <>
          <path className="f" fill={accent} d="M37 23h26l17 11-4 38-10-2v12H34V70l-10 2-4-38z" />
          <path className="s" d="M36.5 22.5h27l16.5 11.3-4 38.5-10-2.2v12.4H34V70l-10 2.3-4-38.5z" />
          <path className="s" d="M41 22.5l9 17 9-17M50 39.5V82.5" />
          <circle className="s" cx="53.8" cy="50" r="1.3" />
          <circle className="s" cx="53.8" cy="60" r="1.3" />
          <circle className="s" cx="53.8" cy="70" r="1.3" />
        </>
      )}

      {type === 'pants' && (
        <>
          <path className="f" fill={accent} d="M32 28h36l4 56H56l-6-38-6 38H28z" />
          <path className="s" d="M31.8 21.5h36.4l4 63H56.3L50 46.5l-6.3 38H27.8z" />
          <path className="s" d="M31.5 29h37" />
          <path className="s" d="M42 25q8 3 16 0" />
        </>
      )}

      {type === 'romper' && (
        <>
          <path className="f" fill={accent} d="M38 26h24l2 18 10 30-14 4-10-14-10 14-14-4 10-30z" />
          <path className="s" d="M39 18v8.5M61 18v8.5M37.5 26.5h25l2 17.5 10.5 30.5-14.6 4.3L50 64.5l-10.4 14.3L25 74.5l10.5-30.5z" />
          <path className="s" d="M42 44q8 5 16 0" />
          <circle className="s" cx="39" cy="26" r="1.4" />
          <circle className="s" cx="61" cy="26" r="1.4" />
        </>
      )}
    </svg>
  );
}
