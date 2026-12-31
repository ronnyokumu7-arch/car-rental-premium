/* ─────────────────────────────────────────────────────────────
   WORDMARK — the Royride text logo: "roy" + "ride" in the brand blue.

   The real logo is set in Proxima Nova (a paid font). Until there is a
   transparent SVG of it, this draws it in Figtree Bold, the closest
   free twin (--font-wordmark, loaded in app/layout.tsx).

   The i's dot is the logo's small open ring, drawn as an SVG. It turns
   once when the parent link (.group) is hovered.

   tone="dark"  for dark backgrounds: silver "roy", glowing blue "ride"
   tone="light" for light backgrounds: the logo's own grey and #005B7F
   Size it with a text-* class; everything scales with the font size.
   ───────────────────────────────────────────────────────────── */

type WordmarkProps = {
  tone?: 'dark' | 'light';
  className?: string;
};

export function Wordmark({ tone = 'dark', className = '' }: WordmarkProps) {
  const roy = tone === 'dark' ? 'wm-roy-dark' : 'wm-roy-light';
  const ride = tone === 'dark' ? 'wm-ride-dark' : 'wm-ride-light';
  const ring = tone === 'dark' ? '#4FA6CB' : '#005B7F';

  return (
    <span
      role="img"
      aria-label="Royride"
      className={`inline-flex items-baseline font-wordmark font-bold lowercase leading-none tracking-[-0.03em] ${className}`}
    >
      <span aria-hidden="true" className={roy}>roy</span>
      <span aria-hidden="true" className={`inline-flex items-baseline ${tone === 'dark' ? 'wm-ride-glow' : ''}`}>
        <span className={ride}>r</span>
        <span className={`relative ${ride}`}>
          ı
          <svg
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="absolute left-1/2 top-[0.085em] w-[0.25em] h-[0.25em] -translate-x-[10%] transition-transform duration-1000 ease-lux group-hover:rotate-[360deg]"
          >
            <circle
              cx="10"
              cy="10"
              r="6.6"
              fill="none"
              stroke={ring}
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeDasharray="31 10.5"
              transform="rotate(36 10 10)"
            />
          </svg>
        </span>
        <span className={ride}>de</span>
      </span>
    </span>
  );
}
