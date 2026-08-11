import { cn } from "@/lib/utils";

/**
 * FINXIS brand wordmark — clean Roboto Slab wordmark.
 * size: "sm" | "md" | "lg" | "hero"
 */
export function BrandWordmark({ size = "md", className, showTagline = false }) {
  return (
    <span className={cn("fx-wordmark", `fx-wordmark--${size}`, className)}>
      <span className="fx-wordmark__text" aria-label="FINXIS">
        FINXIS
      </span>
      {showTagline ? (
        <span className="fx-wordmark__tag">BUSINESS MANAGEMENT</span>
      ) : null}
    </span>
  );
}
