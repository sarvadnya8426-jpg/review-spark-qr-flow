// Change contact details here — used by every contact button in the app.
export const CONTACT = {
  whatsapp: "https://wa.me/91YOUR_WHATSAPP_NUMBER?text=" + encodeURIComponent("Hi, I want to upgrade my ReviewBoost plan."),
  email: "mailto:sarvadnyadhole@gmail.com?subject=" + encodeURIComponent("ReviewBoost enquiry"),
  emailAddress: "sarvadnyadhole@gmail.com",
};

export type Plan = "trial" | "basic" | "yearly";
export const PLAN_LABEL: Record<Plan, string> = { trial: "Free Trial", basic: "Basic", yearly: "Yearly" };

export function daysLeft(expiresAt: string, now = Date.now()): number {
  return Math.ceil((new Date(expiresAt).getTime() - now) / 864e5);
}
export function isExpired(expiresAt: string, now = Date.now()): boolean {
  return new Date(expiresAt).getTime() < now;
}
