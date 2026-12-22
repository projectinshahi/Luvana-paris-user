
// "use client";

// import Image from "next/image";
// import { Libre_Bodoni, Charm } from "next/font/google";

// const libreBodoni = Libre_Bodoni({
//   subsets: ["latin"],
//   weight: ["400"],
// });

// const charm = Charm({
//   subsets: ["latin"],
//   weight: ["400"],
// });

// export default function HeroSection() {
//   return (
//     <section className="relative w-full h-[60vh] md:h-[80vh] lg:h-[90vh] overflow-hidden">

//       <Image
//         src="/images/Rectangle 2.png"
//         alt="Luxury Glow"
//         fill
//         priority

// export default function ImageSection() {
//   const { t, i18n } = useTranslation("common");
//   const [current, setCurrent] = useState(0);
//   const intervalRef = useRef<NodeJS.Timeout | null>(null);

//   const isRTL = i18n.language === "ar";

//   const slides = [
//     {
//       image: "/images/Rectangle 2.png",
//       title: t("hero.chooseGlow"),
//       subtitle: t("hero.luxuryLifestyle"),
//       align: "left",
//     },
//     {
//       image: "/images/herosectionimg.png",
//       title: t("hero.shineHere"),
//       subtitle: t("hero.luxuryLifestyle"),
//       align: "center",
//     },
//     {
//       image:
//         "https://www.shutterstock.com/image-photo/portrait-beautiful-brazilian-woman-after-600nw-2651672513.jpg",
//       title: t("hero.shineConfidence"),
//       subtitle: t("hero.luxuryDefines"),
//       align: "left",
//     },
//     {
//       image:
//         "https://img.freepik.com/premium-photo/stylish-portrait-beautiful-woman-model-confident-elegant-stance_171965-74429.jpg?w=1080",
//       title: t("hero.feelGlamour"),
//       subtitle: t("hero.styleBeauty"),
//       align: "left",
//     },
//   ];

//   // 🔥 Auto Slide
//   useEffect(() => {
//     startAutoSlide();
//     return () => stopAutoSlide();
//   }, []);

//   const startAutoSlide = () => {
//     intervalRef.current = setInterval(() => {
//       setCurrent((prev) => (prev + 1) % slides.length);
//     }, 4000);
//   };

//   const stopAutoSlide = () => {
//     if (intervalRef.current) {
//       clearInterval(intervalRef.current);
//     }
//   };

//   // 🔥 Manual Dot Click
//   const handleDotClick = (index: number) => {
//     stopAutoSlide();
//     setCurrent(index);
//     startAutoSlide();
//   };

//   return (
//     <section className="relative w-full h-[70vh] sm:h-[80vh] md:h-[85vh] lg:h-[95vh] overflow-hidden">

//       {/* Slides */}
//       {slides.map((slide, index) => (
//         <div
//           key={index}
//           className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
//             current === index ? "opacity-100 z-20" : "opacity-0 z-10"
//           }`}
//         >
//           <Image
//             src={slide.image}
//             alt="Hero Slide"
//             fill
//             priority={index === 0}
//             className="object-cover object-center"
//             sizes="100vw"
//           />

//           {/* Dark overlay */}
//           <div className="absolute inset-0 bg-black/50" />

//           {/* Text */}
//           <div
//             className={`relative z-30 h-full flex items-center px-5 sm:px-8 md:px-16 lg:px-24
//             ${
//               slide.align === "center"
//                 ? "justify-center text-center"
//                 : isRTL
//                 ? "justify-end text-right"
//                 : "justify-start text-left"
//             }`}
//           >
//             <div className="max-w-5xl">

//               <h1
//                 className={`${libreBodoni.className}
//                   text-[24px] sm:text-[34px] md:text-[48px] lg:text-[60px] xl:text-[72px]
//                   leading-tight text-[#E3C6A8] mb-3
//                   ${isRTL ? "font-arabic" : ""}
//                 `}
//                 suppressHydrationWarning
//               >
//                 {slide.title}
//               </h1>

//               <p
//                 className={`${charm.className}
//                   text-[16px] sm:text-[20px] md:text-[26px] lg:text-[34px]
//                   text-[#C5A059]
//                   ${isRTL ? "font-arabic" : ""}
//                 `}
//                 suppressHydrationWarning
//               >
//                 {slide.subtitle}
//               </p>

//             </div>
//           </div>
//         </div>
//       ))}

//       {/* 🔥 Dots Navigation - visible on desktop/tablet */}
//       <div className="hidden md:flex absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-40">
//         {slides.map((_, index) => (
//           <button
//             key={index}
//             onClick={() => handleDotClick(index)}
//             className={`transition-all duration-300 rounded-full ${
//               current === index
//                 ? "w-4 h-4 bg-white"
//                 : "w-3 h-3 bg-white/50 hover:bg-white/80"
//             }`}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }
"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { getHome } from "@/lib/homeData";

interface Banner {
  _id: string;
  titleEnglish: string;
  titleArabic: string;
  imageUrlEnglish: string;
  imageUrlArabic: string;
  imageMobileUrlEnglish?: string;
  imageMobileUrlArabic?: string;
  linkUrl?: string;
  sortOrder: number;
  status: string;
}

// Phones held upright (below Tailwind's md, matching the max-md:portrait: classes
// below) get the mobile art; a phone on its side keeps the 2:1 desktop banner.
const PHONE_PORTRAIT = "(max-width: 767px) and (orientation: portrait)";
// Same rule as the backend: a path on this site, never "//host" or "/\host".
const INTERNAL_PATH = /^\/(?![/\\])/;

const showable = (b: Banner) => b.status === "active" && Boolean(b.imageUrlEnglish || b.imageUrlArabic);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ImageSection({ initialData }: { initialData?: any }) {
  const { i18n } = useTranslation("common");
  const isRTL = i18n.language === "ar";

  const [banners, setBanners] = useState<Banner[]>(() => {
    if (!initialData?.banners) return [];
    return (initialData.banners as Banner[])
      .filter(showable)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  });
  const [current, setCurrent] = useState(0);
  const [isLoading, setIsLoading] = useState(() => !initialData);
  // Real aspect ratio (w/h) of each desktop image, measured on load and keyed by its URL.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch banners
  useEffect(() => {
    if (initialData) return;
    const fetchHome = async () => {
      try {
        const data = await getHome();

        if (data) {
          const activeBanners = data.banners
            .filter(showable)
            .sort((a: Banner, b: Banner) => a.sortOrder - b.sortOrder);

          setBanners(activeBanners);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Failed to fetch home data:", error);
        setIsLoading(false);
      }
    };

    fetchHome();
  }, [initialData]);

  // Auto slide with smooth transitions
  const startAutoSlide = useCallback(() => {
    // Respect reduced-motion: no auto-advancing.
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 5000);
  }, [banners.length]);

  const stopAutoSlide = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (banners.length > 1) {
      startAutoSlide();
    }
    return () => stopAutoSlide();
  }, [banners.length, startAutoSlide, stopAutoSlide]);

  const handleDotClick = useCallback((index: number) => {
    stopAutoSlide();
    setCurrent(index);
    startAutoSlide();
  }, [startAutoSlide, stopAutoSlide]);

  // Prev/Next + keyboard — always reset the timer (no rapid-click interruption: crossfade is CSS)
  const goDelta = useCallback((d: number) => {
    stopAutoSlide();
    setCurrent((p) => (p + d + banners.length) % banners.length);
    startAutoSlide();
  }, [banners.length, startAutoSlide, stopAutoSlide]);

  // Pause autoplay when the tab is hidden; resume when visible
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stopAutoSlide();
      else if (banners.length > 1) startAutoSlide();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [banners.length, startAutoSlide, stopAutoSlide]);

  // This language's upload, else the other language's, so a missing one never leaves a hole.
  const desktopSrc = useCallback(
    (b: Banner) => (isRTL ? b.imageUrlArabic || b.imageUrlEnglish : b.imageUrlEnglish || b.imageUrlArabic),
    [isRTL]
  );
  const mobileSrc = (b: Banner) =>
    isRTL ? b.imageMobileUrlArabic || b.imageMobileUrlEnglish : b.imageMobileUrlEnglish || b.imageMobileUrlArabic;

  // Upright phones: when every banner has mobile art, the hero fills the screen between
  // the navbar (flush under it, no gap) and, below sm, the fixed bottom tab bar
  // (4.5rem + safe area, as Footer reserves), and the art is cropped to fit; otherwise
  // they get the desktop banners at 2:1. Banners come with the server render and
  // <picture> picks the file, so there is no desktop→mobile swap.
  // Desktop: ONE ratio for the whole visit, so the hero never resizes while banners
  // load or rotate: the ratio measured on this device's previous visit (applied
  // before first paint by app/layout.tsx), else 2:1.
  const fillsPhone = banners.length > 0 && banners.every((b) => mobileSrc(b));
  const sizeClass = `aspect-[2/1] md:aspect-[var(--hero-ratio-d,2/1)]${
    fillsPhone
      ? " max-md:portrait:aspect-auto max-md:portrait:h-[calc(100svh_-_var(--navbar-h))] max-sm:portrait:h-[calc(100svh_-_var(--navbar-h)_-_4.5rem_-_env(safe-area-inset-bottom))]"
      : ""
  }`;
  const boxRatioD = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hero-ratio-d")) || 2;
  }, []);

  // The most common desktop ratio (a tie goes to the banner shown first), saved for
  // the next visit — never applied mid-visit.
  const bestRatio = useMemo(() => {
    const groups: { ratio: number; count: number; first: number }[] = [];
    banners.forEach((banner, order) => {
      const r = ratios[desktopSrc(banner)];
      if (!r) return;
      const g = groups.find((x) => Math.abs(x.ratio - r) / x.ratio < 0.02);
      if (g) g.count += 1;
      else groups.push({ ratio: r, count: 1, first: order });
    });
    groups.sort((x, y) => y.count - x.count || x.first - y.first);
    return groups[0]?.ratio;
  }, [banners, ratios, desktopSrc]);

  useEffect(() => {
    if (!bestRatio) return;
    try {
      localStorage.setItem("heroRatio-d", String(bestRatio));
    } catch {}
  }, [bestRatio]);

  const measure = (img: HTMLImageElement, desktop: string) => {
    if (!img.naturalWidth || !img.naturalHeight) return;
    // An upright phone showing mobile art says nothing about the desktop image.
    if (fillsPhone && window.matchMedia(PHONE_PORTRAIT).matches) return;
    const r = img.naturalWidth / img.naturalHeight;
    setRatios((prev) => (prev[desktop] === r ? prev : { ...prev, [desktop]: r }));
  };

  // A desktop image that matches its box fills it edge to edge; any other is shown
  // whole on the backdrop instead of having its edges cut off. Until it reports its
  // size it is contained too — identical to cover when it does match, never a crop.
  const fitClass = (desktop: string) => {
    const r = ratios[desktop];
    const matches = (box?: number) => Boolean(r && box && Math.abs(r - box) / box < 0.02);
    return [
      matches(2) ? "object-cover" : "object-contain",
      matches(boxRatioD) ? "md:object-cover" : "md:object-contain",
      fillsPhone && "max-md:portrait:object-cover",
    ]
      .filter(Boolean)
      .join(" ");
  };

  // Loading state
  if (isLoading || !banners.length) {
    return (
      <section className={`relative w-full overflow-hidden bg-champagne ${sizeClass}`}>
        <div className="absolute inset-0 skeleton-luxury" />
      </section>
    );
  }

  return (
    <section
      className={`relative w-full overflow-hidden bg-champagne ${sizeClass}`}
      aria-roledescription="carousel"
      aria-label="Promotional banners"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") goDelta(1); else if (e.key === "ArrowLeft") goDelta(-1); }}
      onMouseEnter={stopAutoSlide}
      onMouseLeave={() => { if (banners.length > 1) startAutoSlide(); }}
    >
      {banners.map((banner, index) => {
        const desktop = desktopSrc(banner);
        const mobile = fillsPhone ? mobileSrc(banner) : undefined;
        const href = banner.linkUrl && INTERNAL_PATH.test(banner.linkUrl) ? banner.linkUrl : undefined;
        const first = index === 0;
        const common = {
          alt: (isRTL ? banner.titleArabic : banner.titleEnglish) || "Promotional banner",
          fill: true,
          // Full-bleed at every breakpoint, so the candidate width is the viewport width.
          sizes: "100vw",
          loading: first ? "eager" : "lazy",
          fetchPriority: first ? "high" : undefined,
        } as const;
        const { props: img } = getImageProps({ ...common, src: desktop });
        const mobileSet = mobile ? getImageProps({ ...common, src: mobile }).props.srcSet : undefined;

        const isActive = current === index;
        const isPrev = current === (index + 1) % banners.length;

        const picture = (
          <picture>
            {mobileSet && <source media={PHONE_PORTRAIT} srcSet={mobileSet} sizes="100vw" />}
            {/* biome-ignore lint/a11y/useAltText: alt comes from getImageProps */}
            <img
              {...img}
              className={`${fitClass(desktop)} object-center`}
              // Also catches an image that finished loading before hydration.
              ref={(el) => { if (el?.complete) measure(el, desktop); }}
              onLoad={(e) => measure(e.currentTarget, desktop)}
            />
          </picture>
        );

        return (
          <div
            key={banner._id}
            // Hidden slides stay out of the tab order and the accessibility tree.
            inert={!isActive}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${isActive
              ? "opacity-100 z-20 scale-100"
              : isPrev
                ? "opacity-0 z-10 scale-105"
                : "opacity-0 z-0 scale-95"
              }`}
            style={{
              transitionProperty: "opacity, transform",
              willChange: isActive || isPrev ? "opacity, transform" : "auto",
            }}
          >
            {href ? (
              <Link href={href} className="absolute inset-0 block">
                {picture}
              </Link>
            ) : (
              picture
            )}
          </div>
        );
      })}

      {/* Prev / Next */}
      {banners.length > 1 && (
        <>
          <button
            aria-label="Previous slide"
            onClick={() => goDelta(-1)}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur text-white items-center justify-center transition focus-visible:ring-2 focus-visible:ring-white focus:outline-none"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button
            aria-label="Next slide"
            onClick={() => goDelta(1)}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur text-white items-center justify-center transition focus-visible:ring-2 focus-visible:ring-white focus:outline-none"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </>
      )}

      {/* Navigation Dots */}
      {banners.length > 1 && (
        <div className="hidden md:flex absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-40">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => handleDotClick(index)}
              aria-label={`Go to slide ${index + 1}`}
              // className={`transition-all duration-500 rounded-full ${current === index
              //   ? "w-8 h-3 bg-white"
              //   : "w-3 h-3 bg-white/50 hover:bg-white/80 hover:scale-110"
              //   }`}
              //               className={`transition-all duration-300 rounded-full ${
              //   current === index
              //     ? "w-8 h-1.5 bg-white"
              //     : "w-2 h-2 bg-white/50"
              // }`}
              // className={`transition-all duration-300 rounded-full ${current === index
              //     ? "w-6 h-1.5 sm:w-8 sm:h-3 bg-white"
              //     : "w-2 h-2 sm:w-3 sm:h-3 bg-white/50"
              //   }`}
              className={`transition-all duration-300 rounded-full focus-visible:ring-2 focus-visible:ring-white focus:outline-none ${
  current === index
    ? "w-[30px] h-[6px] bg-gold"
    : "w-[6px] h-[6px] bg-white/40 hover:bg-white/70"
}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}