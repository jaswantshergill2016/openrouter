import { ReactNode } from "react";
import { Zap } from "lucide-react";

interface AuthPageLayoutProps {
  children: ReactNode;
  orbs?: { background: string; position: React.CSSProperties }[];
}

const DEFAULT_ORBS = [
  {
    background:
      "radial-gradient(circle, oklch(0.6 0.2 264) 0%, transparent 70%)",
    position: {
      top: "-10%",
      left: "-5%",
      animationDuration: "8s",
    } as React.CSSProperties,
  },
  {
    background:
      "radial-gradient(circle, oklch(0.7 0.15 55) 0%, transparent 70%)",
    position: {
      bottom: "-15%",
      right: "-10%",
      animationDuration: "12s",
      animationDelay: "2s",
    } as React.CSSProperties,
  },
];

export function AuthPageLayout({
  children,
  orbs = DEFAULT_ORBS,
}: AuthPageLayoutProps) {
  return (
    <div className="dark min-h-screen relative flex items-center justify-center bg-background overflow-hidden">
      {/* Animated gradient orbs */}
      {orbs.map((orb, i) => (
        <div
          key={i}
          className={`absolute ${i === 0 ? "w-[600px] h-[600px]" : "w-[500px] h-[500px]"} rounded-full ${i === 0 ? "opacity-[0.07] blur-[120px]" : "opacity-[0.05] blur-[100px]"} animate-pulse`}
          style={{ background: orb.background, ...orb.position }}
        />
      ))}

      {/* Dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, oklch(1 0 0 / 0.08) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-[420px] px-6">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2.5 mb-10">
          <div className="flex items-center justify-center size-9 rounded-lg bg-primary/10 border border-primary/20">
            <Zap className="size-4 text-primary" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            OpenRouter
          </span>
        </div>

        {children}
      </div>
    </div>
  );
}
