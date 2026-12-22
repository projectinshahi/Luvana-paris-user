"use client";

import { useEffect, useLayoutEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import axios from "axios";
import { getHome } from "@/lib/homeData";
import { X, ShoppingCart, Play } from "lucide-react";
import { toast } from "react-toastify";
import api from "@/lib/axios";
import { useCurrency } from "@/contexts/CurrencyContext";
import { cldImage, imageSrc, showPlaceholder } from "@/lib/cloudinary";

// ============= INTERFACES =============
interface Variant {
  _id: string;
  nameEnglish: string;
  nameArabic: string;
  price: number;
  mrp: number;
  imageUrlEnglish?: { imageUrl: string }[];
  imageUrlArabic?: { imageUrl: string }[];
}

interface Product {
  _id: string;
  nameEnglish: string;
  nameArabic: string;
  imageUrlEnglish?: { imageUrl: string }[];
  imageUrlArabic?: { imageUrl: string }[];
}

interface Influencer {
  _id: string;
  titleEnglish: string;
  titleArabic: string;
  videoUrl?: string;
  product?: Product;
  variant?: Variant;
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// The strip's cards, in DOM order, and the distance from one card's start to the next.
const cardsOf = (el: HTMLElement) => el.querySelectorAll<HTMLElement>("[data-reel-card]");
const slotWidth = (el: HTMLElement, card: HTMLElement) =>
  card.offsetWidth + (Number.parseFloat(getComputedStyle(el).columnGap) || 0);

// A card's still image. Vertical art fills the 9:16 frame; anything else is shown whole
// on a blurred copy of itself, so nothing is zoomed in or cut off. `fallback` replaces a
// source that fails to load (not every video has every YouTube thumbnail size).
function Poster({ src, fallback, vertical }: { src: string; fallback?: string; vertical?: boolean }) {
  const swap = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
  };
  if (vertical) {
    return <img src={src} onError={swap} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-center" />;
  }
  return (
    <>
      <img src={src} onError={swap} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-60" />
      <img src={src} onError={swap} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-contain" />
    </>
  );
}

// ============= MAIN COMPONENT =============
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function InfluencersReelsSection({ initialData }: { initialData?: any }) {
  const { i18n } = useTranslation("common");
  const isRTL = i18n.language === "ar";
  const router = useRouter();
  const { formatPrice } = useCurrency();

  // State
  const [influencers, setInfluencers] = useState<Influencer[]>(() => {
    if (!initialData?.influencers) return [];
    return (initialData.influencers as Influencer[]).filter(
      (inf) => inf.videoUrl && inf.videoUrl.trim() !== ""
    );
  });
  const [loading, setLoading] = useState(() => !initialData);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null); // the swipeable strip
  // Endless loop. When the reels don't all fit, the strip holds `copies` copies of them.
  // Once scrolling settles (or when it nears an end), the cards furthest out of sight are
  // moved to the other end with the CSS `order` property and scrollLeft moves back by the
  // same distance: nothing on screen moves, and no card leaves the DOM, so a playing reel
  // never reloads. (Moving an iframe in the DOM, as Swiper's loop does, restarts it, and
  // jumping to a clone shows a different player at a different moment of the video.)
  const [copies, setCopies] = useState(1); // 1 until measured after load (and for a single reel)
  const slots = useRef<number[]>([]); // visual position (CSS order) of each card, by DOM index
  const touching = useRef(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null); // mouse drag
  const dragged = useRef(false); // swallow the click that ends a drag
  const aim = useRef<number | null>(null); // where the arrows are taking the strip
  // Cards on or near the screen (by DOM index) and whether the strip is near the
  // viewport: those cards play.
  const [near, setNear] = useState<ReadonlySet<number>>(() => new Set());
  const [onPage, setOnPage] = useState(false);
  const [overflows, setOverflows] = useState(false); // strip wider than the screen → desktop arrows

  // ============= FETCH DATA =============
  useEffect(() => {
    if (initialData) return;
    const fetchInfluencers = async () => {
      try {
        const res = { data: await getHome() };

        if (res.data?.influencers && Array.isArray(res.data.influencers)) {
          const validInfluencers = res.data.influencers.filter(
            (inf: Influencer) => inf.videoUrl && inf.videoUrl.trim() !== ""
          );
          setInfluencers(validInfluencers);
        }
      } catch (error) {
        console.error("❌ Error fetching influencers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInfluencers();
  }, [initialData]);

  // ============= LOOP =============
  // Loops at every width (a single reel stays put), holding enough copies for about two
  // screens of slack on each side, so a fling rarely reaches an end before it settles.
  useEffect(() => {
    const el = scrollRef.current;
    const n = influencers.length;
    if (!el || n < 2) return;
    const resize = new ResizeObserver(() => {
      const card = el.querySelector<HTMLElement>("[data-reel-card]");
      if (!card) return;
      setCopies(Math.max(3, Math.ceil((5 * el.clientWidth) / (n * slotWidth(el, card)))));
      setOverflows(true);
    });
    resize.observe(el);
    return () => resize.disconnect();
  }, [influencers.length]);

  // Lay the copies out with the original reels in the middle, where the first reel was.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const cards = cardsOf(el);
    const mid = Math.floor(copies / 2) * influencers.length;
    slots.current = Array.from(cards, (card, d) => {
      const slot = copies > 1 ? (d + mid) % cards.length : d;
      card.style.order = copies > 1 ? String(slot) : "";
      return slot;
    });
    // The reel before the first ends exactly at the strip's edge (no sliver of it shows).
    const cs = getComputedStyle(el);
    const inset = Number.parseFloat(cs.paddingLeft) - (Number.parseFloat(cs.columnGap) || 0);
    if (copies > 1) el.scrollTo({ left: mid * slotWidth(el, cards[0]) + inset, behavior: "auto" }); // the strip has no smooth scrolling: "auto" is instant
  }, [copies, influencers.length]);

  // Rotate cards from the far side of the strip to the near side until `at` (by default
  // the screen; for the arrows, where their glide ends) is in its middle again. Only
  // cards that are off screen move, so the view stays exactly where it was.
  const recenter = (at?: number) => {
    const el = scrollRef.current;
    if (!el || copies < 2) return;
    const cards = cardsOf(el);
    const total = cards.length;
    const w = slotWidth(el, cards[0]);
    const left = el.scrollLeft;
    const cw = el.clientWidth;
    const pad = Number.parseFloat(getComputedStyle(el).paddingLeft);
    const r = Math.min(
      Math.max(Math.round(((at ?? left) + cw / 2) / w - total / 2), Math.ceil((left + cw - pad) / w) - total),
      Math.floor((left - pad) / w),
    );
    if (!r) return;
    cards.forEach((card, d) => {
      slots.current[d] = (((slots.current[d] - r) % total) + total) % total;
      card.style.order = String(slots.current[d]);
    });
    el.scrollTo({ left: left - r * w, behavior: "auto" });
    if (drag.current) drag.current.left -= r * w;
    if (aim.current !== null) aim.current -= r * w;
  };

  // Recenter once scrolling settles, and at once if it gets within half a screen of an
  // end. Not while a finger is down: it can still be dragging.
  // biome-ignore lint/correctness/useExhaustiveDependencies: recenter reads refs only
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || copies < 2) return;
    let idle: ReturnType<typeof setTimeout> | undefined;
    // A recenter's scroll correction stops an arrow glide (scrolling can also pause
    // briefly on a busy page): send the glide on to where it was going.
    const recenterKeepingGlide = () => {
      recenter();
      if (aim.current === null) return;
      if (Math.abs(el.scrollLeft - aim.current) > 1) el.scrollTo({ left: aim.current, behavior: "smooth" });
      else aim.current = null; // arrived
    };
    const onScroll = () => {
      if (Math.min(el.scrollLeft, el.scrollWidth - el.clientWidth - el.scrollLeft) < el.clientWidth / 2) recenterKeepingGlide();
      clearTimeout(idle);
      idle = setTimeout(() => !touching.current && !drag.current && recenterKeepingGlide(), 150);
    };
    const down = () => { touching.current = true; aim.current = null; };
    const up = () => { touching.current = false; onScroll(); };
    const wheel = () => { aim.current = null; }; // the wheel takes over from the arrows
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", wheel, { passive: true });
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => {
      clearTimeout(idle);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", up);
    };
  }, [copies]);

  // ============= CARDS ON SCREEN =============
  // Cards within ~one card of the visible strip play, so a reel is already running when
  // it scrolls into view. Settles for 200 ms first, so a fling or scrolling the page
  // straight past the section starts no players.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-observe when the cards change
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const seen = new Set<number>();
    let visible = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { setNear(new Set(seen)); setOnPage(visible); }, 200);
    };
    const cardsSeen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const d = Number((e.target as HTMLElement).dataset.reelCard);
        if (e.isIntersecting) seen.add(d); else seen.delete(d);
      }
      settle();
    }, { root: el, rootMargin: "0px 280px" });
    for (const card of cardsOf(el)) cardsSeen.observe(card);
    const pageSeen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; settle(); }, { rootMargin: "200px 0px" });
    pageSeen.observe(el);
    return () => {
      clearTimeout(timer);
      cardsSeen.disconnect();
      pageSeen.disconnect();
    };
  }, [copies, influencers.length]);

  // ============= HANDLERS =============

  // const handleCardClick = (influencer: Influencer) => {
  //   const index = influencers.findIndex(inf => inf._id === influencer._id);
  //   if (index !== -1 && influencer.product && influencer.variant) {
  //     setSelectedIndex(index);
  //   }
  // };
  const handleCardClick = (index: number) => {
  const realIndex = index % influencers.length;
  setSelectedIndex(realIndex);
};

  const handleCloseModal = () => {
    setSelectedIndex(null);
  };

  const handlePrevious = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex > 0 ? selectedIndex - 1 : influencers.length - 1);
    }
  };

  const handleNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex < influencers.length - 1 ? selectedIndex + 1 : 0);
    }
  };

  const handleAddToCart = async () => {
    if (selectedIndex === null) return;
    const selectedInfluencer = influencers[selectedIndex];
    if (!selectedInfluencer?.variant?._id) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login first");
        return;
      }

      setAddingToCart(true);
      await api.post("/user/cart", {
        variant: selectedInfluencer.variant._id,
        quantity: 1,
      });

      toast.success("✅ Added to cart!");
      handleCloseModal();
    } catch (error: any) {
      console.error("❌ Cart error:", error);
      toast.error(error?.response?.data?.message || "Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleProductClick = () => {
    if (selectedIndex === null) return;
    const selectedInfluencer = influencers[selectedIndex];
    if (!selectedInfluencer?.product?._id) return;
    
    router.push(`/brands/${selectedInfluencer.product._id}`);
  };

  // ============= ESC KEY HANDLER =============
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // ============= HELPERS =============
  const getProductName = (inf: Influencer) => {
    return isRTL
      ? inf.product?.nameArabic || inf.product?.nameEnglish || ""
      : inf.product?.nameEnglish || inf.product?.nameArabic || "";
  };

  // const getProductImage = (inf: Influencer) => {
  //   return isRTL
  //     ? inf.variant?.imageUrlArabic?.[0]?.imageUrl ||
  //         inf.variant?.imageUrlEnglish?.[0]?.imageUrl ||
  //         inf.product?.imageUrlArabic?.[0]?.imageUrl ||
  //         inf.product?.imageUrlEnglish?.[0]?.imageUrl
  //     : inf.variant?.imageUrlEnglish?.[0]?.imageUrl ||
  //         inf.variant?.imageUrlArabic?.[0]?.imageUrl ||
  //         inf.product?.imageUrlEnglish?.[0]?.imageUrl ||
  //         inf.product?.imageUrlArabic?.[0]?.imageUrl;
  // };
  const getProductImage = (inf: Influencer) => {
  if (!inf) return "";

  const variantImage = isRTL
    ? inf.variant?.imageUrlArabic?.[0]?.imageUrl ||
      inf.variant?.imageUrlEnglish?.[0]?.imageUrl
    : inf.variant?.imageUrlEnglish?.[0]?.imageUrl ||
      inf.variant?.imageUrlArabic?.[0]?.imageUrl;

  if (variantImage) return variantImage;

  const productImage = isRTL
    ? inf.product?.imageUrlArabic?.[0]?.imageUrl ||
      inf.product?.imageUrlEnglish?.[0]?.imageUrl
    : inf.product?.imageUrlEnglish?.[0]?.imageUrl ||
      inf.product?.imageUrlArabic?.[0]?.imageUrl;

  return productImage || "/placeholder.png";
};
  // ============= INSTAGRAM HELPER =============
// const getInstagramId = (url?: string) => {
//   if (!url) return "";
//   if (url.includes("instagram.com/reel/")) {
//     return url.split("instagram.com/reel/")[1]?.split("/")[0];
//   }
//   return "";
// };
  // The 11-character id from youtube.com/shorts/ID, youtu.be/ID, watch?v=ID or /embed/ID.
  const getYouTubeId = (url?: string) =>
    url?.match(/(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/)?.[1] ?? "";

  // ============= RENDER =============
  if (loading || !influencers.length) return null;

  // Every reel on or near the screen plays (none for reduced motion). Instagram has no
  // player that fits a card.
  const playable = (inf: Influencer) => !!getYouTubeId(inf.videoUrl) || !inf.videoUrl?.includes("instagram.com/");
  const motion = !reducedMotion();
  // Arrows move by whole cards and land on a card's edge. A press during the previous
  // press's glide carries on from where that glide is going, so quick presses add up;
  // the strip is first recentered around where the glide will end.
  const page = (dir: 1 | -1) => {
    const el = scrollRef.current;
    const card = el?.querySelector<HTMLElement>("[data-reel-card]");
    if (!el || !card) return;
    const w = slotWidth(el, card);
    const step = Math.max(1, Math.floor((el.clientWidth * 0.8) / w)) * w;
    aim.current = Math.round(((aim.current ?? el.scrollLeft) + dir * step) / w) * w;
    recenter(aim.current); // moves aim along with the cards
    el.scrollTo({ left: aim.current, behavior: motion ? "smooth" : "auto" });
  };
  const endDrag = () => {
    if (drag.current?.moved) dragged.current = true;
    drag.current = null;
    recenter();
  };

  return (
    <>
      <section className="relative w-full py-10 bg-cream overflow-hidden" dir="ltr">
        <header className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-3 sm:gap-6 mb-6">
            {/* decorative — flex-1 keeps both lines equal width so the heading is always the true center */}
            <span aria-hidden className="flex-1 h-px bg-linear-to-r from-transparent via-gold/50 to-gold" />
            <div className="flex flex-col items-center text-center min-w-0">
              <h2 className="text-gold-dark text-xl sm:text-2xl md:text-3xl font-light tracking-widest uppercase break-words">
                {isRTL ? "المؤثرون" : "Influencers"}
              </h2>
              <span className="text-gold-dark/60 text-xs sm:text-sm mt-1">
                {isRTL ? "الريلز" : "Scrolls"}
              </span>
            </div>
            <span aria-hidden className="flex-1 h-px bg-linear-to-r from-gold via-gold/50 to-transparent" />
          </div>
        </header>

        {/* CAROUSEL — swipe, drag with the mouse, or use the arrows on desktop; loops
            endlessly both ways (a single reel is centred). No scroll
            snapping: it would also snap the loop's own scroll corrections, a visible jump. */}
        <div className="relative mt-5 mb-4">
          <div
            ref={scrollRef}
            onPointerDown={(e) => {
              dragged.current = false;
              aim.current = null; // a touch or drag takes over from the arrows
              if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
            }}
            onPointerMove={(e) => {
              const g = drag.current;
              if (!g) return;
              const dx = e.clientX - g.x;
              if (!g.moved) {
                if (Math.abs(dx) < 6) return;
                g.moved = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
              e.currentTarget.scrollLeft = g.left - dx;
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onClickCapture={(e) => {
              if (!dragged.current) return;
              dragged.current = false;
              e.preventDefault();
              e.stopPropagation();
            }}
            className="flex flex-nowrap justify-center-safe overflow-x-auto overflow-y-hidden gap-3 md:gap-4 px-4 pt-1 pb-6 overscroll-x-contain [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {Array.from({ length: copies }, (_, copy) => influencers.map((influencer, index) => {
              const d = copy * influencers.length + index; // DOM index; `index` is the reel
              const url = influencer.videoUrl || "";
              const ytId = getYouTubeId(url);
              const live = onPage && motion && near.has(d) && playable(influencer);
              const name = getProductName(influencer);
              const action = isRTL ? "فتح الريل" : "Open reel";

              return (
                <div
                  // Copies get their own keys and are never reordered by React (the loop
                  // reorders with CSS), so no card, and no player, is ever remounted.
                  key={`${influencer._id}:${copy}`}
                  data-reel-card={d}
                  // The copies repeat the originals: hidden from screen readers and Tab.
                  aria-hidden={copy > 0 || undefined}
                  className="group shrink-0 w-[180px] sm:w-[200px] md:w-[220px] lg:w-[240px] max-w-[260px] flex flex-col rounded-2xl overflow-hidden bg-card border border-line shadow-luxury transition-colors duration-300 hover:border-gold"
                >
                  <div className="relative aspect-[9/16] overflow-hidden bg-ink">
                    {live && ytId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&playsinline=1&rel=0`}
                        title={name || "Influencer reel"}
                        loading="lazy"
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        tabIndex={-1}
                        className="absolute inset-0 w-full h-full border-0"
                      />
                    ) : live ? (
                      <video src={url} autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover" />
                    ) : ytId ? (
                      // Shorts are vertical: YouTube's original-aspect thumbnail fills the frame.
                      url.includes("/shorts/") ? (
                        <Poster vertical src={`https://i.ytimg.com/vi/${ytId}/oar2.jpg`} fallback={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`} />
                      ) : (
                        <Poster src={`https://i.ytimg.com/vi/${ytId}/hq720.jpg`} fallback={`https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`} />
                      )
                    ) : (
                      // Instagram has no public thumbnail: show the featured product instead.
                      <Poster src={imageSrc(getProductImage(influencer), 640)} fallback="/placeholder.png" />
                    )}

                    {/* Lies over the player too: a swipe or drag that starts on it still moves
                        the strip, and a tap opens the full viewer (sound, Add to Bag). */}
                    <button
                      type="button"
                      tabIndex={copy > 0 ? -1 : undefined}
                      aria-label={name ? `${action}: ${name}` : action}
                      onClick={() => handleCardClick(index)}
                      className="absolute inset-0 grid place-items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                    >
                      {!live && (
                        <span className="grid place-items-center size-10 rounded-full bg-black/35 text-white ring-1 ring-white/50 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                          <Play size={16} className="fill-current translate-x-px" />
                        </span>
                      )}
                    </button>
                  </div>

                  {influencer.product && influencer.variant && (
                    <button
                      type="button"
                      tabIndex={copy > 0 ? -1 : undefined}
                      onClick={() => handleCardClick(index)}
                      dir={isRTL ? "rtl" : "ltr"}
                      className="w-full p-2.5 flex flex-col gap-1 text-start cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
                    >
                      <span className="text-ink text-sm font-medium leading-5 line-clamp-2 min-h-10">{name}</span>
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-gold-dark text-sm font-semibold whitespace-nowrap">
                          {formatPrice(influencer.variant.price)}
                        </span>
                        {influencer.variant.mrp > influencer.variant.price && (
                          <span className="text-ink-soft text-[11px] line-through whitespace-nowrap">
                            {formatPrice(influencer.variant.mrp)}
                          </span>
                        )}
                      </span>
                    </button>
                  )}
                </div>
              );
            }))}
          </div>

          {/* Arrows for desktop, shown only when some cards are off screen. */}
          {overflows && (
            <>
              <button
                type="button"
                aria-label={isRTL ? "السابق" : "Previous"}
                onClick={() => page(-1)}
                className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur text-white items-center justify-center transition focus-visible:ring-2 focus-visible:ring-white focus:outline-none"
              >
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <button
                type="button"
                aria-label={isRTL ? "التالي" : "Next"}
                onClick={() => page(1)}
                className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur text-white items-center justify-center transition focus-visible:ring-2 focus-visible:ring-white focus:outline-none"
              >
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </>
          )}
        </div>
      </section>

      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-100 bg-black flex items-center justify-center"
          onClick={handleCloseModal}
         dir="ltr" 
        >
          <button
            onClick={handleCloseModal}
            className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <X size={24} className="text-white" />
          </button>

          <div className="relative w-full h-full flex items-center justify-center gap-4 px-4">
            {(() => {
              const prevIndex = selectedIndex > 0 ? selectedIndex - 1 : influencers.length - 1;
              const prevInfluencer = influencers[prevIndex];
              const isYouTube = prevInfluencer.videoUrl?.includes("youtube.com") || prevInfluencer.videoUrl?.includes("youtu.be");

              return (
                <div
                  className="hidden lg:block w-60 aspect-[9/16] shrink-0 opacity-40 hover:opacity-60 transition-opacity cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevious();
                  }}
                >
                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-gray-900">
                    {isYouTube ? (
                      (() => {
                        const videoId = getYouTubeId(prevInfluencer.videoUrl);
                        if (videoId) {
                          return (
                            <img
                              src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                              alt="Previous"
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          );
                        }
                        return null;
                      })()
                    ) : (
                      <video
                        src={prevInfluencer.videoUrl}
                        muted
                        loop
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              );
            })()}

            {(() => {
              const currentInfluencer = influencers[selectedIndex];
              const isYouTube = currentInfluencer.videoUrl?.includes("youtube.com") || currentInfluencer.videoUrl?.includes("youtu.be");

              return (
                <div
                  // 9:16, up to 400px wide, never wider or taller than the screen.
                  className="relative w-[min(25rem,calc(100vw_-_2rem),calc((100svh_-_2rem)*9/16))] aspect-[9/16] shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black shadow-2xl">
                    {isYouTube ? (
                      (() => {
                        const videoId = getYouTubeId(currentInfluencer.videoUrl);
                        if (videoId) {
                          return (
                            <div className="absolute inset-0 w-full h-full overflow-hidden">
                              <iframe
                                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=1&playsinline=1&rel=0`}
                                className="absolute inset-0 w-full h-full"
                                style={{
                                  border: 'none',
                                  width: '100%',
                                  height: '100%',
                                  minWidth: '100%',
                                  minHeight: '100%',
                                  objectFit: 'cover',
                                  position: 'absolute',
                                  top: '50%',
                                  left: '50%',
                                  transform: 'translate(-50%, -50%)'
                                }}
                                allow="autoplay; encrypted-media"
                                allowFullScreen
                              />
                            </div>
                          );
                        }
                        return null;
                      })()
                    ) : (
                      <video
                        src={currentInfluencer.videoUrl}
                        autoPlay
                        loop
                        controls
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}

                    {currentInfluencer.product && currentInfluencer.variant && (
                      <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black via-black/95 to-transparent p-6">
                        <div 
                          onClick={handleProductClick}
                          className="bg-white rounded-2xl p-4 mb-3 shadow-xl cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
                        >
                          <div className="flex gap-3">
                            <div className="w-20 h-20 shrink-0 bg-gray-100 rounded-xl overflow-hidden">
                              <img
                                src={imageSrc(getProductImage(currentInfluencer), 400)}
                                alt={getProductName(currentInfluencer)}
                                onError={showPlaceholder}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">
                                {getProductName(currentInfluencer)}
                              </h3>
                              
                              <div className="flex items-center gap-2 mt-2">
                                <span className="text-lg font-bold text-gray-900">
                                  {formatPrice(currentInfluencer.variant.price)}
                                </span>
                                {currentInfluencer.variant.mrp > currentInfluencer.variant.price && (
                                  <>
                                    <span className="text-sm text-gray-500 line-through">
                                      {formatPrice(currentInfluencer.variant.mrp)}
                                    </span>
                                    <span className="text-xs font-semibold text-green-600">
                                      {Math.round(
                                        ((currentInfluencer.variant.mrp - currentInfluencer.variant.price) /
                                          currentInfluencer.variant.mrp) *
                                          100
                                      )}% OFF
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart();
                          }}
                          disabled={addingToCart}
                          className="w-full bg-white hover:bg-gray-100 text-black font-semibold py-4 px-6 rounded-full transition disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                        >
                          <ShoppingCart size={20} />
                          {addingToCart ? "Adding..." : (isRTL ? "أضف إلى السلة" : "Add to Bag")}
                        </button>

                        {/* <p className="text-center text-white/50 text-xs mt-3">
                          powered by Tozoh
                        </p> */}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {(() => {
              const nextIndex = selectedIndex < influencers.length - 1 ? selectedIndex + 1 : 0;
              const nextInfluencer = influencers[nextIndex];
              const isYouTube = nextInfluencer.videoUrl?.includes("youtube.com") || nextInfluencer.videoUrl?.includes("youtu.be");

              return (
                <div
                  className="hidden lg:block w-60 aspect-[9/16] shrink-0 opacity-40 hover:opacity-60 transition-opacity cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                >
                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-gray-900">
                    {isYouTube ? (
                      (() => {
                        const videoId = getYouTubeId(nextInfluencer.videoUrl);
                        if (videoId) {
                          return (
                            <img
                              src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                              alt="Next"
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          );
                        }
                        return null;
                      })()
                    ) : (
                      <video
                        src={nextInfluencer.videoUrl}
                        muted
                        loop
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrevious();
            }}
            className="lg:hidden absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="lg:hidden absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
