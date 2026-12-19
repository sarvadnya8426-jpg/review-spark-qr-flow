import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, ExternalLink, QrCode, Send } from "lucide-react";

export function QuickActions({ link, shopName }: { link: string; shopName: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Please copy the link yourself.");
    }
  }

  const share = `https://wa.me/?text=${encodeURIComponent(`Please share your experience with ${shopName}: ${link}`)}`;

  return (
    <section
      aria-label="Quick actions"
      className="card-premium flex flex-wrap items-center gap-2 p-4"
    >
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-gold inline-flex items-center gap-2 !py-2"
      >
        <ExternalLink className="h-4 w-4" />
        Preview my page
      </a>
      <a href="#qr-code" className="btn-outline inline-flex items-center gap-2 !py-2">
        <QrCode className="h-4 w-4" />
        My QR code
      </a>
      <a
        href={share}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-outline inline-flex items-center gap-2 !py-2"
      >
        <Send className="h-4 w-4" />
        Share on WhatsApp
      </a>
      <button
        type="button"
        onClick={() => void copyLink()}
        className="btn-outline inline-flex items-center gap-2 !py-2"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </section>
  );
}
