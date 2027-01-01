import { cn } from "@/lib/utils";

interface NuvioLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

/**
 * Architectural geometric "N" monogram for Nuvio with a restrained cobalt AI node.
 * Works cleanly in both light mode (#111111) and dark mode (#EBEBEB).
 */
export function NuvioLogo({
  size = 28,
  showWordmark = false,
  className,
  wordmarkClassName,
}: NuvioLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Crisp rounded square frame */}
        <rect
          x="1.5"
          y="1.5"
          width="29"
          height="29"
          rx="7.5"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        {/* Architectural geometric folded N */}
        <path
          d="M9.5 22.5V9.5H12.9L19.1 18.6V9.5H22.5V22.5H19.1L12.9 13.4V22.5H9.5Z"
          fill="currentColor"
        />
        {/* Restrained cobalt AI node accent at upper-right pillar notch */}
        <circle cx="24.5" cy="7.5" r="2.6" fill="#2383E2" />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            "text-[15.5px] font-bold tracking-[-0.03em] leading-none",
            wordmarkClassName
          )}
        >
          Nuvio
        </span>
      )}
    </span>
  );
}
