import { useId, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

interface SharePopoverProps {
  roomNumber: string;
  bedType: string;
}

export function SharePopover({ roomNumber, bedType }: SharePopoverProps) {
  const popoverId = useId();
  const [copied, setCopied] = useState(false);

  const shareText = `Check out ${bedType} (${roomNumber}) at PyScript Hotel!`;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const platforms = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
    {
      name: "X / Twitter",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        popoverTarget={popoverId}
        aria-label={`Share room ${roomNumber}`}
      >
        <Share2 size={16} />
      </button>

      <div id={popoverId} popover="auto" style={{ minWidth: "13rem" }}>
        <p style={{ fontWeight: 700, marginBottom: "0.5rem", fontSize: "0.9rem" }}>
          Share Room {roomNumber}
        </p>
        <div style={{ display: "grid", gap: "0.35rem" }}>
          {platforms.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
              style={{ justifyContent: "flex-start", textDecoration: "none" }}
            >
              {p.name}
            </a>
          ))}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleCopy}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        </div>
      </div>
    </>
  );
}