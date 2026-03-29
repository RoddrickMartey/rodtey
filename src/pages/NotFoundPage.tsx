import { Link } from "react-router-dom";
import {
  ShoppingBagIcon,
  TagIcon,
  StorefrontIcon,
  HouseIcon,
} from "@phosphor-icons/react";
import { useState } from "react";

const floaters = [
  { icon: "bag", top: "10%", left: "8%", size: 72, delay: "0s", dur: "4s" },
  {
    icon: "clock",
    top: "15%",
    right: "10%",
    size: 64,
    delay: "0.5s",
    dur: "5.5s",
  },
  {
    icon: "laptop",
    bottom: "20%",
    left: "5%",
    size: 88,
    delay: "0.2s",
    dur: "3.8s",
  },
  {
    icon: "phone",
    bottom: "25%",
    right: "7%",
    size: 72,
    delay: "1s",
    dur: "6s",
  },
  {
    icon: "triangle",
    top: "55%",
    left: "12%",
    size: 56,
    delay: "0.8s",
    dur: "5s",
  },
  {
    icon: "square",
    top: "40%",
    right: "4%",
    size: 60,
    delay: "0.3s",
    dur: "4.5s",
  },
];

const shortcuts = [
  {
    label: "Browse products",
    sub: "Find something to buy",
    to: "/products",
    icon: ShoppingBagIcon,
  },
  {
    label: "See categories",
    sub: "Shop by category",
    to: "/categories",
    icon: TagIcon,
  },
  {
    label: "Find vendors",
    sub: "Browse local stores",
    to: "/vendors",
    icon: StorefrontIcon,
  },
  { label: "Go home", sub: "Back to the start", to: "/", icon: HouseIcon },
];

function getIconSvg(icon: string, size: number) {
  switch (icon) {
    case "bag":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 52 52"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="4" y="16" width="44" height="32" rx="6" />
          <path d="M18 16 C18 8 34 8 34 16" strokeLinecap="round" />
        </svg>
      );
    case "clock":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 44 44"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="22" cy="22" r="18" />
          <path d="M22 12 L22 22 L30 22" strokeLinecap="round" />
        </svg>
      );
    case "laptop":
      return (
        <svg
          width={size}
          height={size * 0.8}
          viewBox="0 0 60 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="4" y="4" width="52" height="32" rx="6" />
          <rect x="18" y="36" width="24" height="8" rx="3" />
          <rect x="8" y="10" width="20" height="14" rx="2" strokeWidth="1" />
        </svg>
      );
    case "phone":
      return (
        <svg
          width={size * 0.75}
          height={size * 1.2}
          viewBox="0 0 36 56"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect x="2" y="2" width="32" height="52" rx="6" />
          <circle cx="18" cy="12" r="4" />
        </svg>
      );
    case "triangle":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 36 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M18 4 L32 28 L4 28 Z" strokeLinejoin="round" />
        </svg>
      );
    case "square":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <rect
            x="4"
            y="4"
            width="32"
            height="32"
            rx="4"
            transform="rotate(15 20 20)"
          />
        </svg>
      );
    default:
      return null;
  }
}
function generateFloaterColors() {
  const baseHue = 162; // your primary hue
  const rand = (min: number, max: number) => Math.random() * (max - min) + min;

  return {
    stroke: `oklch(${rand(0.75, 0.9)} ${rand(0.12, 0.2)} ${baseHue + rand(-8, 8)})`,
    glow: `oklch(${rand(0.8, 0.95)} ${rand(0.15, 0.22)} ${baseHue + rand(-6, 6)})`,
  };
}
function randomizedFloatersFunc(base: typeof floaters) {
  return base.map((f) => {
    const rand = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    const colors = generateFloaterColors();

    return {
      ...f,
      offsetX: rand(-6, 6),
      offsetY: rand(-10, 10),
      scale: rand(1.4, 2.2),
      rotate: rand(-8, 8),
      stroke: colors.stroke,
      glow: colors.glow,
    };
  });
}

export default function NotFoundPage() {
  const [randomizedFloaters] = useState(() => randomizedFloatersFunc(floaters));
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center px-4 relative overflow-hidden bg-[oklch(0.696_0.17_162)]">
      {/* ─── Floating decorative shapes ─────────────── */}
      <style>{`
        @keyframes float1 { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-18px) rotate(5deg)} }
        @keyframes float2 { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-12px) rotate(-4deg)} }
        @keyframes float3 { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-22px) rotate(3deg)} }
        @keyframes float4 { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-8px) rotate(-6deg)} }
        @keyframes float5 { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-14px) rotate(4deg)} }
        @keyframes blink  { 0%,100%{opacity:0.5} 50%{opacity:1} }
        .float-1{animation:float1 4s ease-in-out infinite}
        .float-2{animation:float2 5.5s ease-in-out infinite}
        .float-3{animation:float3 3.8s ease-in-out infinite}
        .float-4{animation:float4 6s ease-in-out infinite}
        .float-5{animation:float5 5s ease-in-out infinite}
        .blink{animation:blink 3s ease-in-out infinite}
      `}</style>

      {randomizedFloaters.map((f, i) => (
        <div
          key={i}
          className={`float-${(i % 5) + 1} absolute pointer-events-none`}
          style={{
            top: f.top,
            bottom: f.bottom,
            left: f.left,
            right: f.right,
            animationDelay: f.delay,
            transform: `translate(${f.offsetX}px, ${f.offsetY}px) scale(${f.scale}) rotate(${f.rotate}deg)`,
            color: f.stroke,
            filter: `drop-shadow(0 0 6px ${f.glow})`,
            opacity: 0.35,
          }}
        >
          {getIconSvg(f.icon, f.size)}
        </div>
      ))}

      {/* ─── Main content ────────────────────────────── */}
      <div className="text-center max-w-md relative z-10 text-white">
        <div className="text-8xl font-bold tracking-tighter text-white/10 -mb-6 select-none">
          404
        </div>

        <div className="blink mb-6">
          <svg width="64" height="64" viewBox="0 0 64 64" className="mx-auto">
            <circle
              cx="32"
              cy="32"
              r="28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-border"
            />
            <path
              d="M20 38 Q32 26 44 38"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="text-white/70"
            />
            <circle cx="23" cy="26" r="2.5" className="fill-muted-foreground" />
            <circle cx="41" cy="26" r="2.5" className="fill-muted-foreground" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold tracking-tight mb-3">
          This page took a wrong turn
        </h1>

        <p className="text-white/70 text-sm leading-relaxed mb-8 max-w-sm mx-auto">
          We looked everywhere but couldn't find what you're after. It may have
          moved, been deleted, or never existed — oops.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-8">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.to}
                to={s.to}
                className="flex flex-col items-start gap-1 p-4 border border-white/20 bg-white/10 backdrop-blur-sm hover:bg-white/20 hover:border-white/40 transition-all duration-200 text-left"
              >
                <Icon className="w-4 h-4 text-white mb-1" weight="duotone" />
                <span className="text-sm font-medium">{s.label}</span>
                <span className="text-xs text-white/70">{s.sub}</span>
              </Link>
            );
          })}
        </div>

        <p className="text-xs text-white/70">
          If something looks broken,{" "}
          <Link to="/messages" className="text-secondary hover:underline">
            let us know
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
