import { isValidGoogleUrl } from "@/lib/review";

/**
 * Checks the link's format only. It cannot tell whether Google opens the right
 * review box, so scan the QR once after saving.
 * Returns null when nothing looks wrong.
 */
export function reviewLinkIssue(value: string | null | undefined): string | null {
  const url = (value ?? "").trim();
  if (!url) return "No Google review link added.";
  if (/\s/.test(url) || !isValidGoogleUrl(url)) {
    return "This doesn't look like a Google review link. It should start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/.";
  }
  if (url.startsWith("https://g.page/") && !/\/review\/?(\?.*)?$/.test(url)) {
    return "This g.page link should end with /review so it opens the review box.";
  }
  if (url.startsWith("https://search.google.com/") && !url.includes("/local/writereview")) {
    return "This looks like a search link. Use the review link from Google Business Profile (Ask for reviews).";
  }
  if (url.startsWith("https://maps.app.goo.gl/")) {
    return "A Maps share link opens the shop page, not the review box. Use the Ask for reviews link instead.";
  }
  return null;
}
