import React from "react";

interface BrandLogoProps {
  variant?: "auto" | "mark" | "full";
  className?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = "auto",
  className = "",
}) => {
  if (variant === "mark") {
    return (
      <img
        src="/logo-mark.svg"
        // alt="Nature's Wig Shop"
        className={`h-8 w-8 shrink-0 object-contain ${className}`}
      />
    );
  }

  if (variant === "full") {
    return (
      <img
        src="/logo-desktop.svg"
        // alt="Nature's Wig Shop"
        className={`h-9 w-auto shrink-0 object-contain ${className}`}
      />
    );
  }

  // variant === "auto": compact N-leaf mark on small phones, full horizontal lockup on sm+ screens
  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/logo-mark.svg"
        // alt="Nature's Wig Shop"
        className="h-8 w-8 shrink-0 object-contain sm:hidden"
      />
      <img
        src="/logo-desktop.svg"
        // alt="Nature's Wig Shop"
        className="hidden h-9 w-auto shrink-0 object-contain sm:block"
      />
    </span>
  );
};

export default BrandLogo;
