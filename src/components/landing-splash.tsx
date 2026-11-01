import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/review-spark-logo.png.asset.json";
import "./landing-splash.css";

const SESSION_KEY = "review-spark:landing-splash-seen";

export function LandingSplash() {
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [svgSupported, setSvgSupported] = useState(true);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Storage may be disabled; never prevent the homepage from loading.
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(prefersReduced);
    setSvgSupported(typeof SVGSVGElement !== "undefined");
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), prefersReduced ? 300 : 2200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="landing-splash" data-reduced={reduced}>
      <Button variant="ghost" className="splash-skip" aria-label="Skip Review Spark introduction" onClick={() => setVisible(false)}>
        <span className="splash-glow" aria-hidden="true" />
        {svgSupported ? (
          <svg className="splash-logo" viewBox="0 0 360 275" role="img" aria-label="Review Spark">
            <defs>
              <linearGradient id={`${id}-bubble`} x1="0" y1="0" x2="0.45" y2="1">
                <stop stopColor="var(--splash-cyan)" /><stop offset="1" stopColor="var(--splash-deep-blue)" />
              </linearGradient>
              <linearGradient id={`${id}-arrow`} x1="0" y1="1" x2="0.8" y2="0">
                <stop stopColor="var(--splash-teal)" /><stop offset="1" stopColor="var(--splash-green)" />
              </linearGradient>
              <clipPath id={`${id}-text`}><rect x="0" y="213" width="360" height="62" /></clipPath>
              <clipPath id={`${id}-star`}><path d="M173 75 Q176 74 178 80 L184 94 199 95 Q204 95 201 100 L189 110 193 125 Q194 131 189 128 L173 119 159 128 Q154 131 155 125 L159 110 147 100 Q143 96 148 95 L164 94 169 80 Q170 75 173 75Z" /></clipPath>
              <mask id={`${id}-arrow-mask`}><path className="splash-arrow-trace" d="M158 163 Q227 178 268 92" /></mask>
            </defs>
            <g className="splash-corners">
              <path pathLength="100" d="M103 41 H83 Q68 41 68 56 V73" />
              <path pathLength="100" d="M257 41 H276 Q291 41 291 56 V73" />
              <path pathLength="100" d="M68 158 V180 Q68 195 83 195 H103" />
              <path pathLength="100" d="M291 158 V180 Q291 195 276 195 H257" />
            </g>
            <path className="splash-bubble" fill={`url(#${id}-bubble)`} d="M119 61 H220 Q251 61 255 92 L245 100 253 109 Q228 155 185 164 H159 L128 188 Q121 192 122 183 L123 163 Q96 155 96 126 V97 Q96 61 132 61Z" />
            <path className="splash-star" d="M173 75 Q176 74 178 80 L184 94 199 95 Q204 95 201 100 L189 110 193 125 Q194 131 189 128 L173 119 159 128 Q154 131 155 125 L159 110 147 100 Q143 96 148 95 L164 94 169 80 Q170 75 173 75Z" />
            <g clipPath={`url(#${id}-star)`}><path className="splash-shine" d="M165 70 H171 L190 135 H184Z" /></g>
            <g className="splash-arrow" mask={`url(#${id}-arrow-mask)`}>
              <path fill={`url(#${id}-arrow)`} d="M151 176 Q221 171 261 107 L253 101 Q249 98 254 95 L289 76 Q294 73 295 79 L297 117 Q298 123 293 120 L284 114 Q242 186 151 176Z" />
            </g>
            <g clipPath={`url(#${id}-text)`}>
              <text className="splash-wordmark" x="180" y="258" textAnchor="middle"><tspan className="splash-review">Review</tspan><tspan className="splash-spark"> Spark</tspan></text>
            </g>
          </svg>
        ) : <img className="splash-fallback" src={logoAsset.url} alt="Review Spark" />}
        <span className="splash-line" aria-hidden="true" />
      </Button>
    </div>
  );
}