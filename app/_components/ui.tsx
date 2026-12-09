import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import type { Service } from "../_lib/site";

type IconProps = ComponentProps<"svg">;

const base = (p: IconProps) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

export const ArrowUpRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const ArrowRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
);
export const Phone = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 3h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 6 6l1.5-2.3L20 14.6V18a2 2 0 0 1-2.2 2A16 16 0 0 1 3 5.2 2 2 0 0 1 5 3z" />
  </svg>
);
export const Chat = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 5h16v11H9l-5 4z" />
    <path d="M8 10h.01M12 10h.01M16 10h.01" strokeWidth={2.4} />
  </svg>
);
export const Mail = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
export const Sun = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const Flake = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l2.6-.5L5.8 7.4M18.2 16.6l-.8-2.6 2.6-.5M4 13.5l2.6.5-.8 2.6M18.2 7.4l-.8 2.6 2.6.5" />
  </svg>
);
export const Leaf = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 19C5 10 11 5 20 5c0 9-5 15-14 15z" />
    <path d="m5 19 8-8" />
  </svg>
);
export const Pin = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const Check = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

const SERVICE_PATHS: Record<Service["icon"], ReactNode> = {
  mower: (
    <>
      <path d="m3 4 6 9" />
      <path d="M6 13h11.5a2.5 2.5 0 0 1 2.5 2.5v.5H6z" />
      <path d="M10.5 13v-2.5h5V13" />
      <circle cx="8.5" cy="18.5" r="2" />
      <circle cx="17" cy="18.5" r="2" />
    </>
  ),
  trimmer: (
    <>
      <path d="m4 4 11.5 11.5" />
      <path d="m7.5 4.5-2.8 3" />
      <path d="m14.5 14 3.5 3.5-2.5 2.5L12 16.5z" />
      <path d="M19 20.5l2 1M20.5 19l1 2" />
    </>
  ),
  hedge: (
    <>
      <path d="M5 15.5a3.8 3.8 0 0 1 1.6-7.3 5.2 5.2 0 0 1 10-.6 3.9 3.9 0 0 1 2.4 7.9z" />
      <path d="M12 15.5V21M8 21h8" />
    </>
  ),
  mulch: (
    <>
      <path d="M3 9h12l-2.2 6H6z" />
      <path d="M15 9h3l3-3" />
      <circle cx="8" cy="18.5" r="2" />
      <path d="m12.8 15 2 3.5" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10 11 5 20 5c0 9-5 15-14 15z" />
      <path d="m5 19 8-8" />
    </>
  ),
  plow: (
    <>
      <path d="M8 16.5V9.5h5.5l3 3H20v4h-1.5" />
      <path d="M14.5 16.5h-4" />
      <path d="M2.5 8.5 6 10v6.5l-3.5 1.5z" />
      <path d="M10.5 9.5V7.5h2v2" />
      <circle cx="12.5" cy="17" r="1.9" />
      <circle cx="17.5" cy="17" r="1.9" />
    </>
  ),
  salt: (
    <>
      <path d="M8.5 3h7v3l2 3v11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V9l2-3z" />
      <path d="M10.5 4.6h.01M13.5 4.6h.01M6.5 13h11" strokeWidth={2} />
    </>
  ),
  shovel: (
    <>
      <path d="m14.5 2.5 3 3" />
      <path d="M16 4 9.5 10.5" />
      <path d="m10.8 9.2 4 4-5.6 5.6a3 3 0 0 1-4.2 0 3 3 0 0 1 0-4.2z" />
    </>
  ),
};

export function ServiceIcon({ name, ...p }: IconProps & { name: Service["icon"] }) {
  return <svg {...base(p)}>{SERVICE_PATHS[name]}</svg>;
}

/** The client's logo: red plow truck and zero-turn mower. `light` is the white version for dark backgrounds. */
export function Logo({ light = false, className = "", preload = false }: { light?: boolean; className?: string; preload?: boolean }) {
  return (
    <Image
      src={light ? "/brand/logo-light.png" : "/brand/logo-dark.png"}
      alt="A2Z Mowing & Plowing LLC"
      width={400}
      height={279}
      preload={preload}
      className={`h-auto ${className}`}
    />
  );
}

export const Facebook = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z" />
  </svg>
);
export const Google = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z" />
    <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" opacity=".8" />
    <path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2z" opacity=".6" />
    <path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" opacity=".9" />
  </svg>
);
export const Plus = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

type CTAProps = {
  href: string;
  children: string;
  variant?: "lawn" | "dark" | "glass" | "cream" | "amber";
  icon?: boolean;
  external?: boolean;
  className?: string;
  cursor?: string;
};

const VARIANTS = {
  lawn: "bg-lawn text-forest",
  dark: "bg-forest text-cream",
  glass: "bg-white/12 text-white ring-1 ring-white/25 backdrop-blur-md",
  cream: "bg-cream text-forest",
  amber: "bg-amber text-night",
};
const DOTS = {
  lawn: "bg-forest text-lawn",
  dark: "bg-lawn text-forest",
  glass: "bg-white text-forest",
  cream: "bg-forest text-cream",
  amber: "bg-night text-amber",
};

/** Pill button: the label rolls on hover and the arrow disc turns. */
export function CTA({ href, children, variant = "lawn", icon = true, external, className = "", cursor }: CTAProps) {
  return (
    <a
      href={href}
      data-magnetic
      data-cursor={cursor}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={`group inline-flex h-12 items-center gap-3 rounded-full pr-1.5 pl-6 text-[15px] font-medium tracking-tight transition-[background-color,box-shadow] duration-500 ${icon ? "" : "pr-6"} ${VARIANTS[variant]} ${className}`}
    >
      <span className="roll">
        <span data-text={children}>{children}</span>
      </span>
      {icon && (
        <span className={`grid size-9 place-items-center rounded-full transition-transform duration-500 ease-out-expo group-hover:rotate-45 ${DOTS[variant]}`}>
          <ArrowUpRight className="size-4" />
        </span>
      )}
    </a>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-2 ${className}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </p>
  );
}
