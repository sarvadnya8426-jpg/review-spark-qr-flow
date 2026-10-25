// Change contact details here — used by every contact button in the app.
export const CONTACT = {
  whatsapp: "https://wa.me/918767415075?text=" + encodeURIComponent("Hi, I want to upgrade my Review Spark plan."),
  whatsappDisplay: "+91 87674 15075",
  email: "mailto:sarvadnyadhole@gmail.com?subject=" + encodeURIComponent("Review Spark enquiry"),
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
