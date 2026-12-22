"use client";

import Image from "next/image";
import { imageSrc, showPlaceholder } from "@/lib/cloudinary";
import { useEffect, useState, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { getHome } from "@/lib/homeData";
import { Autoplay, Pagination, Keyboard, A11y, FreeMode, Mousewheel } from "swiper/modules";
import { marqueeSwipe } from "@/lib/marqueeSwipe";
import "swiper/css";
import "swiper/css/pagination";

type CategoryFromBackend = {
  _id: string;
  nameEnglish: string;
  nameArabic: string;
  descriptionEnglish: string;
  descriptionArabic: string;
  imageUrlEnglish: string;
  imageUrlArabic: string;
  status: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function ExploreMoreSection({ initialData }: { initialData?: any }) {
  const { t, i18n } = useTranslation("common");
  const isRTL = i18n.language === "ar";
  const [categories, setCategories] = useState<CategoryFromBackend[]>(() =>
    ((initialData?.categories as CategoryFromBackend[] | undefined) ?? []).filter((c) => c.status === "active")
  );
  const [loaded, setLoaded] = useState(() => !!initialData);
  const swiperRef = useRef<any>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);

  // Autoplay only while the carousel is on screen. Swiper's autoplay runs its own
  // animation-frame timer and re-orders the looped slides on every step, which kept
  // restyling the page for as long as it was open, even far below the fold.
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      const autoplay = swiperRef.current?.autoplay;
      if (!autoplay) return;
      if (!entry.isIntersecting) autoplay.stop();
      else if (!hoverRef.current) autoplay.start();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loaded]);

  // Intelligent duplication so the loop is ALWAYS full — no empty space ever.
  // 1 → 1 1 1 …, 2 → 1 2 1 2 …, 3 → 1 2 3 1 2 3 …; 5+ tiles seamlessly.
  const carouselCategories = useMemo(() => {
    if (!categories.length) return [];
    const MIN_SLIDES = 12; // covers up to 5-per-view with a full buffer
    const repeat = Math.max(3, Math.ceil(MIN_SLIDES / categories.length));
    return Array.from({ length: repeat }).flatMap(() => categories);
  }, [categories]);

  /* ================= FETCH CATEGORIES (once) ================= */
  useEffect(() => {
    if (initialData) return;
    const fetchCategories = async () => {
      try {
        const data = await getHome();

        if (data?.categories) {
          setCategories(
            data.categories.filter(
              (cat: CategoryFromBackend) => cat.status === "active"
            )
          );
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoaded(true);
      }
    };

    fetchCategories();
  }, [initialData]);

  // While loading, keep the section's place with a placeholder row (see BestSellers).
  if (loaded && categories.length === 0) return null;

  return (
    <>
      <style>{`
        /* Pagination dots (scoped to this section) */
        .explore-pagination-custom .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: #E8DED2;
          opacity: 1;
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          border-radius: 4px;
        }
        .explore-pagination-custom .swiper-pagination-bullet-active {
          background: #8B5E3C;
          width: 26px;
        }

        /* Equal card heights across all slides */
        .swiper-slide { height: auto; }
        .swiper-slide > * { height: 100%; }

        /* Continuous marquee — constant-speed, seamless infinite scroll */
        .swiper-marquee .swiper-wrapper {
          transition-timing-function: linear; /* no !important: a swipe's glide sets its own timing inline (lib/marqueeSwipe) */
        }
      `}</style>

      <section className="relative w-full py-24 overflow-hidden bg-cream">
        <Image
          src="/images/golden.jpg"
          alt="Golden background"
          fill
          className="object-cover"
          priority
        />

        <div className="absolute inset-0 bg-linear-to-b from-cream/80 via-champagne/85 to-cream/80" />

        <div className="relative z-10">
          {/* TITLE — constrained to the site container */}
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <header className={`text-center mb-16 ${isRTL ? "font-arabic" : ""}`}>
              <div className="flex items-center justify-center gap-3 sm:gap-6 mb-4 sm:mb-6">
                {/* decorative — equal flex-1 (capped) lines on BOTH sides keep the heading the true center */}
                <span aria-hidden className="flex-1 max-w-32 h-px bg-linear-to-r from-transparent to-gold" />
                <h2
                  className="text-gold-dark text-3xl sm:text-4xl md:text-5xl font-normal tracking-wide break-words"
                  style={{ fontFamily: "'Cactus Classical Serif', serif" }}
                >
                  {t("exploreMore.title")}
                </h2>
                <span aria-hidden className="flex-1 max-w-32 h-px bg-linear-to-r from-gold to-transparent" />
              </div>
              <p
                className="text-muted text-base md:text-lg tracking-wider font-normal"
                style={{ fontFamily: "'Cactus Classical Serif', serif" }}
              >
                {t("exploreMore.subtitle")}
              </p>
            </header>
          </div>

          {/* CAROUSEL — identical behaviour to Best Sellers (seamless infinite) */}
          <div className="w-full max-w-[1728px] mx-auto px-4 sm:px-5 md:px-6 lg:px-8 xl:px-10 2xl:px-12 min-[1920px]:px-16">
            {loaded ? (
            <div
              ref={carouselRef}
              className="relative"
              onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; hoverRef.current = true; const s = swiperRef.current; if (!s) return; s.autoplay?.stop(); s.setTransition(0); s.setTranslate(s.getTranslate()); s.animating = false; s.updateActiveIndex(); /* the freeze cancels the transition, so nothing clears the flag (loop mode ignores the arrows while it is set) and the index still names the slide it was heading to */ }}
              onPointerLeave={(e) => { if (e.pointerType !== "mouse") return; hoverRef.current = false; const s = swiperRef.current; if (!s) return; s.animating = false; /* freeze cancels the transition (no transitionend) → animating stays true → loop's slideNext bails; reset it so autoplay can advance */ s.setTransition(s.params.speed); s.autoplay?.start(); }}
            >
              {/* Prev — circular, vertically centered, on the carousel's left edge */}
              <button
                aria-label="Previous slide"
                onClick={() => swiperRef.current?.slidePrev(700)}
                className="hidden sm:flex absolute start-0 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-card/95 backdrop-blur border border-line shadow-luxury items-center justify-center text-ink-soft hover:text-cream hover:bg-gold hover:border-gold hover:scale-110 active:scale-95 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-gold focus:outline-none"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>

              <Swiper
                onSwiper={(s) => (swiperRef.current = s)}
                {...marqueeSwipe}
                modules={[Autoplay, Pagination, Keyboard, A11y, FreeMode, Mousewheel]}
                spaceBetween={12}
                slidesPerView={2}
                loop={true}
                loopAdditionalSlides={5}
                speed={4000}
                grabCursor={true}
                allowTouchMove={true}
                autoplay={{
                  delay: 0,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: false, // manual onMouseEnter/Leave own pause+resume; Swiper's own gate desyncs with them
                }}
                keyboard={{ enabled: true }}
                a11y={{
                  enabled: true,
                  prevSlideMessage: "Previous slide",
                  nextSlideMessage: "Next slide",
                }}
                pagination={{
                  clickable: true,
                  dynamicBullets: true,
                  el: ".explore-pagination-custom",
                }}
                breakpoints={{
                  480: { slidesPerView: 2, spaceBetween: 16 },
                  768: { slidesPerView: 3, spaceBetween: 20 },
                  1024: { slidesPerView: 4, spaceBetween: 24 },
                  1280: { slidesPerView: 5, spaceBetween: 24 },
                }}
                className="swiper-marquee w-full"
                dir="ltr"
              >
                {carouselCategories.map((item, index) => {
                  const title = isRTL
                    ? item.nameArabic || item.nameEnglish
                    : item.nameEnglish || item.nameArabic;
                  const description = isRTL
                    ? item.descriptionArabic || item.descriptionEnglish
                    : item.descriptionEnglish || item.descriptionArabic;
                  const img = isRTL
                    ? item.imageUrlArabic || item.imageUrlEnglish
                    : item.imageUrlEnglish || item.imageUrlArabic;

                  return (
                    <SwiperSlide key={`${item._id}-${index}`} className="h-auto">
                      {/* A real link: Swiper's drag guard (preventDefault) stops it firing after a swipe. */}
                      <Link
                        href={`/brands?category=${item._id}`}
                        className="group h-full flex flex-col transition-transform duration-300 hover:-translate-y-1"
                      >
                        <div className="relative w-full aspect-[4/5] overflow-hidden rounded-xl border border-gold/40 hover:border-gold-dark shadow-luxury hover:shadow-luxury-lg transition-all duration-300">
                          {img && (
                            <Image
                              src={imageSrc(img)}
                              alt={title || ""}
                              onError={showPlaceholder}
                              fill
                              sizes="(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          )}
                        </div>

                        <h3
                          className={`mt-6 text-gold-dark text-lg md:text-xl font-medium tracking-wide ${
                            isRTL ? "text-right font-arabic" : "text-left"
                          }`}
                        >
                          {title}
                        </h3>

                        <p
                          className={`mt-3 text-ink-soft text-sm md:text-base leading-relaxed font-light ${
                            isRTL ? "text-right font-arabic" : "text-left"
                          }`}
                        >
                          {description}
                        </p>
                      </Link>
                    </SwiperSlide>
                  );
                })}
              </Swiper>

              {/* Next — circular, vertically centered, on the carousel's right edge */}
              <button
                aria-label="Next slide"
                onClick={() => swiperRef.current?.slideNext(700)}
                className="hidden sm:flex absolute end-0 top-1/2 translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-card/95 backdrop-blur border border-line shadow-luxury items-center justify-center text-ink-soft hover:text-cream hover:bg-gold hover:border-gold hover:scale-110 active:scale-95 transition-all duration-300 focus-visible:ring-2 focus-visible:ring-gold focus:outline-none"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>

              {/* Pagination — always centered */}
              <div className="explore-pagination-custom mt-8 flex gap-2 justify-center items-center"></div>
            </div>
            ) : (
              <>
              <div aria-hidden className="grid grid-cols-2 gap-3 min-[480px]:gap-4 md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-6 xl:grid-cols-5">
                  <div className="">
                    <div className="w-full aspect-[4/5] rounded-xl border border-gold/40 skeleton-luxury" />
                    <div className="mt-6 h-7 w-1/2 skeleton-luxury" />
                    <div className="mt-3 h-12 w-full skeleton-luxury" />
                  </div>
                  <div className="">
                    <div className="w-full aspect-[4/5] rounded-xl border border-gold/40 skeleton-luxury" />
                    <div className="mt-6 h-7 w-1/2 skeleton-luxury" />
                    <div className="mt-3 h-12 w-full skeleton-luxury" />
                  </div>
                  <div className="hidden md:block ">
                    <div className="w-full aspect-[4/5] rounded-xl border border-gold/40 skeleton-luxury" />
                    <div className="mt-6 h-7 w-1/2 skeleton-luxury" />
                    <div className="mt-3 h-12 w-full skeleton-luxury" />
                  </div>
                  <div className="hidden lg:block ">
                    <div className="w-full aspect-[4/5] rounded-xl border border-gold/40 skeleton-luxury" />
                    <div className="mt-6 h-7 w-1/2 skeleton-luxury" />
                    <div className="mt-3 h-12 w-full skeleton-luxury" />
                  </div>
                  <div className="hidden xl:block ">
                    <div className="w-full aspect-[4/5] rounded-xl border border-gold/40 skeleton-luxury" />
                    <div className="mt-6 h-7 w-1/2 skeleton-luxury" />
                    <div className="mt-3 h-12 w-full skeleton-luxury" />
                  </div>
              </div>
              <div aria-hidden className="mt-8 h-2" />
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
