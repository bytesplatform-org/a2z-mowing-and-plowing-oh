import Image from "next/image";
import type { Photo } from "../_lib/site";

/**
 * A photo split into vertical bands, like the passes of a mower. Each band is
 * a full-size copy of the image clipped to its slice, so the bands line up
 * perfectly; animate `[data-band]` clip-paths to reveal it pass by pass.
 * Even bands come in from the bottom, odd bands from the top.
 */
export function bandClip(i: number, n: number, shown: boolean) {
  const l = ((i * 100) / n).toFixed(3);
  const r = (100 - ((i + 1) * 100) / n).toFixed(3);
  if (shown) return `inset(0% ${r}% 0% ${l}%)`;
  return i % 2 ? `inset(0% ${r}% 100% ${l}%)` : `inset(100% ${r}% 0% ${l}%)`;
}

export function StripeReveal({
  photo,
  bands,
  sizes = "100vw",
  position = "50% 50%",
  className = "",
  imgClassName = "",
}: {
  photo: Photo;
  bands: number;
  sizes?: string;
  position?: string;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={`absolute inset-0 ${className}`} aria-hidden>
      {Array.from({ length: bands }, (_, i) => (
        <div key={i} data-band className="absolute inset-0 overflow-hidden" style={{ clipPath: bandClip(i, bands, false) }}>
          <div data-zoom className="absolute inset-0">
            <Image src={photo.src} alt="" fill sizes={sizes} className={`object-cover ${imgClassName}`} style={{ objectPosition: position }} />
          </div>
        </div>
      ))}
    </div>
  );
}
