"use client";

import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toggleWishlist, useWishlist } from "@/lib/wishlist";

/**
 * Wishlist toggle for one product variant: filled red when saved, outline when not.
 * Callers place and style it (className); it never lets a click reach the card's link.
 * Saved hearts carry aria-pressed="true", so callers can keep them visible with
 * `aria-pressed:opacity-100` where unsaved hearts only appear on hover.
 */
export default function WishlistHeart({
  variantId,
  size = 16,
  className = "",
}: {
  variantId?: string;
  size?: number;
  className?: string;
}) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === "ar";
  const wishlist = useWishlist();
  const saved = !!variantId && wishlist.has(variantId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={isAr ? "حفظ في المفضلة" : "Save to wishlist"}
      disabled={!variantId}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (variantId) toggleWishlist(variantId, isAr);
      }}
      className={`flex items-center justify-center min-w-9 min-h-9 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-default ${className}`}
    >
      <Heart
        size={size}
        strokeWidth={2}
        className={`transition-transform duration-200 ${saved ? "fill-red-500 text-red-500 scale-110" : "fill-none"}`}
      />
    </button>
  );
}
