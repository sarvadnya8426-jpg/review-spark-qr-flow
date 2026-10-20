//#region node_modules/.nitro/vite/services/ssr/assets/contact-D7ec2902.js
var CONTACT = {
	whatsapp: "https://wa.me/918767415075?text=" + encodeURIComponent("Hi, I want to upgrade my ReviewBoost plan."),
	email: "mailto:sarvadnyadhole@gmail.com?subject=" + encodeURIComponent("ReviewBoost enquiry"),
	emailAddress: "sarvadnyadhole@gmail.com"
};
var PLAN_LABEL = {
	trial: "Free Trial",
	basic: "Basic",
	yearly: "Yearly"
};
function daysLeft(expiresAt, now = Date.now()) {
	return Math.ceil((new Date(expiresAt).getTime() - now) / 864e5);
}
function isExpired(expiresAt, now = Date.now()) {
	return new Date(expiresAt).getTime() < now;
}
//#endregion
export { isExpired as i, PLAN_LABEL as n, daysLeft as r, CONTACT as t };
