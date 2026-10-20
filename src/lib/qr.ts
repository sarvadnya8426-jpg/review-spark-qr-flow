
import QRCode from "qrcode";

export const NAVY = "#0B1B34";
export const GOLD = "#C9A227";
export const GOLD_LIGHT = "#E6C766";
export const IVORY = "#FAF7F0";

export type QrCardTemplate =
  | "premium-gold"
  | "modern-navy"
  | "elegant-beige"
  | "bold-bright"
  | "fresh-minimal";

export const QR_CARD_TEMPLATES: {
  id: QrCardTemplate;
  name: string;
  description: string;
}[] = [
  {
    id: "premium-gold",
    name: "Premium Gold",
    description: "Navy, gold and luxury detailing",
  },
  {
    id: "modern-navy",
    name: "Modern Navy",
    description: "Professional navy and white",
  },
  {
    id: "elegant-beige",
    name: "Elegant Beige",
    description: "Warm ivory with gold accents",
  },
  {
    id: "bold-bright",
    name: "Bold & Bright",
    description: "Vibrant, high-contrast design",
  },
  {
    id: "fresh-minimal",
    name: "Fresh Minimal",
    description: "Clean white and simple typography",
  },
];

export function qrDataUrl(text: string, size = 600) {
  return QRCode.toDataURL(text, {
    width: size,
    margin: 2,
    color: { dark: NAVY, light: "#FFFFFF" },
    errorCorrectionLevel: "M",
  });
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
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load QR image."));
    img.src = src;
  });
}

export async function qrCardDataUrl(
  shopName: string,
  link: string,
  template: QrCardTemplate = "premium-gold",
): Promise<string> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const W = 1200;
  const H = 1700;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create QR card.");
  }

  const palettes = {
    "premium-gold": {
      bg: "#0B1B34",
      bg2: "#13294B",
      accent: "#C9A227",
      text: "#FAF7F0",
      sub: "#E6C766",
      qrBg: "#FFFFFF",
    },
    "modern-navy": {
      bg: "#102B4E",
      bg2: "#183D68",
      accent: "#FFFFFF",
      text: "#FFFFFF",
      sub: "#D8E7F7",
      qrBg: "#FFFFFF",
    },
    "elegant-beige": {
      bg: "#FAF4E8",
      bg2: "#EFE2CA",
      accent: "#A77B35",
      text: "#352B20",
      sub: "#6B5943",
      qrBg: "#FFFFFF",
    },
    "bold-bright": {
      bg: "#5425C7",
      bg2: "#E64C91",
      accent: "#FFE66D",
      text: "#FFFFFF",
      sub: "#FFF5D6",
      qrBg: "#FFFFFF",
    },
    "fresh-minimal": {
      bg: "#FFFFFF",
      bg2: "#F3F6F8",
      accent: "#176B55",
      text: "#172B28",
      sub: "#52645F",
      qrBg: "#FFFFFF",
    },
  } as const;

  const palette = palettes[template];

  // Background
  const background = ctx.createLinearGradient(0, 0, W, H);
  background.addColorStop(0, palette.bg);
  background.addColorStop(1, palette.bg2);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, W, H);

  // Premium gold glow
  if (template === "premium-gold") {
    const glow = ctx.createRadialGradient(
      W / 2, 0, 0,
      W / 2, 0, 900,
    );
    glow.addColorStop(0, "rgba(201,162,39,0.30)");
    glow.addColorStop(1, "rgba(201,162,39,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  // Card borders
  const inset = template === "fresh-minimal" ? 28 : 44;
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = template === "fresh-minimal" ? 3 : 6;
  ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);

  if (
    template === "premium-gold" ||
    template === "elegant-beige"
  ) {
    ctx.lineWidth = 2;
    ctx.strokeRect(
      inset + 20,
      inset + 20,
      W - (inset + 20) * 2,
      H - (inset + 20) * 2,
    );
  }

  // Business name
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = palette.text;

  let fontSize = 86;
  ctx.font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;

  while (
    ctx.measureText(shopName).width > W - 180 &&
    fontSize > 40
  ) {
    fontSize -= 4;
    ctx.font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;
  }

  ctx.fillText(shopName, W / 2, 260);

  // Accent divider
  ctx.fillStyle = palette.accent;
  ctx.fillRect(W / 2 - 90, 310, 180, 6);

  // Heading
  ctx.fillStyle = palette.sub;
  ctx.font = '500 62px "Playfair Display", Georgia, serif';
  ctx.fillText("Scan to review us", W / 2, 425);

  // Star decoration
  ctx.font = "48px Arial, sans-serif";
  ctx.fillText("★ ★ ★ ★ ★", W / 2, 505);

  // White QR area
  const boxSize = 760;
  const boxX = (W - boxSize) / 2;
  const boxY = 565;

  ctx.fillStyle = palette.qrBg;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxSize, boxSize, 36);
  ctx.fill();

  // Generate QR from the exact supplied review-page URL.
  const qrUrl = await qrDataUrl(link, 680);
  const qrImage = await loadImg(qrUrl);

  ctx.drawImage(
    qrImage,
    boxX + 40,
    boxY + 40,
    boxSize - 80,
    boxSize - 80,
  );

  // Footer text
  ctx.fillStyle = palette.text;
  ctx.font = "600 38px Arial, sans-serif";
  ctx.fillText("YOUR EXPERIENCE MATTERS", W / 2, 1400);

  ctx.fillStyle = palette.sub;
  ctx.font = "400 32px Arial, sans-serif";
  ctx.fillText("Please leave an honest review.", W / 2, 1460);

  ctx.fillStyle = palette.accent;
  ctx.font = "600 34px Arial, sans-serif";
  ctx.fillText("Powered by ReviewBoost", W / 2, 1570);

  return canvas.toDataURL("image/png");
}
