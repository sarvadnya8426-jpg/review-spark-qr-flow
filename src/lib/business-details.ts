import { z } from "zod";

export const mobileNumberSchema = z.string().trim().max(32).transform((value) => {
  const compact = value.replace(/[\s()-]/g, "");
  return /^\d{10}$/.test(compact) ? `+91${compact}` : compact;
}).refine((value) => /^\+[1-9]\d{7,14}$/.test(value) &&
  (!value.startsWith("+91") || /^\+91[6-9]\d{9}$/.test(value)),
  "Enter a valid mobile number (India: +91 followed by 10 digits).");

export const googleMapsUrlSchema = z.string().trim().max(2048).refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || /\s/.test(value)) return false;
    if (["maps.app.goo.gl", "g.page"].includes(url.hostname)) return url.pathname.length > 1;
    if (url.hostname === "goo.gl") return url.pathname.startsWith("/maps/") && url.pathname.length > 6;
    if (/^maps\.google\.(com|co\.in)$/.test(url.hostname)) return true;
    return /^(www\.)?google\.(com|co\.in)$/.test(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname);
  } catch { return false; }
}, "Enter a valid HTTPS Google Maps or Business Profile link.");

export const hasBusinessMobile = (mobile: string | null | undefined) => Boolean(mobile?.trim());