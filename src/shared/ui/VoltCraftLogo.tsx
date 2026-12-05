import { Zap } from "lucide-react";

interface VoltCraftLogoProps {
  /** "light" = white logo for orange backgrounds, "brand" = orange logo for white backgrounds */
  tone?: "light" | "brand";
  size?: "md" | "lg";
  /** Icon only (for narrow screens). */
  compact?: boolean;
}

export default function VoltCraftLogo({ tone = "brand", size = "md", compact = false }: VoltCraftLogoProps) {
  const big = size === "lg";
  const color = tone === "light" ? "text-white" : "text-brand";
  return (
    <span className={`inline-flex items-center gap-2 font-extrabold tracking-tight ${color}`}>
      <span
        className={`inline-flex items-center justify-center rounded-xl ${
          tone === "light" ? "bg-white text-brand" : "bg-brand text-white"
        } ${big ? "h-14 w-14" : "h-9 w-9"}`}
      >
        <Zap className={big ? "h-8 w-8 fill-current" : "h-5 w-5 fill-current"} />
      </span>
      {compact ? <span className="sr-only">VoltCraft</span> : <span className={big ? "text-4xl" : "text-2xl"}>VoltCraft</span>}
    </span>
  );
}
