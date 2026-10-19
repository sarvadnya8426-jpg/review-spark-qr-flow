import QRCode from "qrcode";

export const NAVY = "#0B1B34";
export const GOLD = "#C9A227";
export const GOLD_LIGHT = "#E6C766";
export const IVORY = "#FAF7F0";

export function qrDataUrl(text: string, size = 600) {
  return QRCode.toDataURL(text, { width: size, margin: 2, color: { dark: NAVY, light: "#FFFFFF" }, errorCorrectionLevel: "M" });
}

export function downloadDataUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

export async function qrCardDataUrl(shopName: string, link: string) {
  if (document.fonts?.ready) await document.fonts.ready;
  const W = 1200, H = 1700;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, NAVY); bg.addColorStop(1, "#13294B");
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, 0, 0, W / 2, 0, 900);
  glow.addColorStop(0, "rgba(201,162,39,0.35)"); glow.addColorStop(1, "rgba(201,162,39,0)");
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.strokeStyle = GOLD; x.lineWidth = 6; x.strokeRect(40, 40, W - 80, H - 80);
  x.lineWidth = 2; x.strokeRect(60, 60, W - 120, H - 120);

  x.textAlign = "center"; x.fillStyle = IVORY;
  let fs = 92;
  x.font = `600 ${fs}px "Playfair Display", serif`;
  while (x.measureText(shopName).width > W - 220 && fs > 40) { fs -= 4; x.font = `600 ${fs}px "Playfair Display", serif`; }
  x.fillText(shopName, W / 2, 260);
  const gg = x.createLinearGradient(W / 2 - 100, 0, W / 2 + 100, 0);
  gg.addColorStop(0, GOLD_LIGHT); gg.addColorStop(1, GOLD);
  x.fillStyle = gg; x.fillRect(W / 2 - 100, 310, 200, 6);
  x.fillStyle = GOLD_LIGHT; x.font = `500 64px "Playfair Display", serif`;
  x.fillText("Scan to review us", W / 2, 430);
  x.font = `48px serif`; x.fillText("★ ★ ★ ★ ★", W / 2, 510);

  const box = 760, bx = (W - box) / 2, by = 580;
  x.fillStyle = "#FFFFFF";
  x.beginPath(); x.roundRect(bx, by, box, box, 48); x.fill();
  const img = await loadImg(await qrDataUrl(link, 680));
  x.drawImage(img, bx + 40, by + 40, box - 80, box - 80);

  x.fillStyle = "rgba(250,247,240,0.75)"; x.font = `400 34px Inter, sans-serif`;
  x.fillText("Please write an honest review.", W / 2, 1450);
  x.fillStyle = GOLD; x.font = `600 30px Inter, sans-serif`;
  x.fillText("ReviewBoost", W / 2, 1580);
  return c.toDataURL("image/png");
}
