import type { SwiperProps } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper/types";

/* Swipe handling shared by the homepage marquees (Best Sellers, Explore More), which
   autoplay at speed 4000 with linear timing. Without free mode a released swipe snapped
   using that same 4 s linear transition, so it crawled to a halt instead of gliding.
   Free mode glides on from the finger's speed, and the marquee resumes when it settles.
   The Swiper must also load the FreeMode and Mousewheel modules. */

// Ease-out that leaves at the finger's speed: Swiper glides half the release velocity
// over the duration, and this curve starts at twice its average speed.
const GLIDE = "cubic-bezier(0.5, 1, 0.89, 1)";
const dragged = new WeakSet<SwiperClass>();
const glides = new WeakMap<SwiperClass, boolean>(); // glide in progress → resume autoplay after it?

const resume = (s: SwiperClass) => {
  // A press stops the marquee mid-transition, so no transitionend clears this flag,
  // and a looped Swiper refuses to slide while it is set.
  s.animating = false;
  // Autoplay gives every step `speed` ms, but after a glide or a press the marquee sits
  // between slides, so its first step would rush or crawl. Scale that one step to its
  // distance; start() reads the speed right away, and later steps run from slide edges.
  const speed = s.params.speed ?? 0;
  const next = s.snapGrid[s.activeIndex + 1];
  const step = s.snapGrid[1] - s.snapGrid[0];
  if (next !== undefined && step > 0) s.params.speed = Math.max(1, (speed * (next + s.translate)) / step);
  s.autoplay?.start();
  s.params.speed = speed;
};

const settle = (s: SwiperClass, resumeAutoplay: boolean) => {
  // Back to the stylesheet's linear marquee timing. This must happen before the next
  // slideTo: it reads layout (pagination) before its own events, which starts the move.
  s.wrapperEl.style.transitionTimingFunction = "";
  if (resumeAutoplay) resume(s);
};

export const marqueeSwipe: SwiperProps = {
  freeMode: { enabled: true, momentumBounce: false },
  mousewheel: { forceToAxis: true }, // sideways trackpad swipes; a vertical wheel still scrolls the page
  onTouchStart: (s) => {
    dragged.delete(s);
    glides.delete(s);
    s.autoplay?.stop();
  },
  onSliderFirstMove: (s) => {
    dragged.add(s);
    s.wrapperEl.style.transitionTimingFunction = GLIDE;
  },
  onTouchEnd: (s, e) => {
    const touch = !("pointerType" in e && e.pointerType === "mouse"); // mouse: the hover handlers pause and resume
    // Runs once Swiper's own release handling has started any glide.
    queueMicrotask(() => {
      if (s.destroyed) return;
      if (dragged.has(s) && s.animating) glides.set(s, touch);
      else settle(s, touch);
    });
  },
  onTransitionEnd: (s) => {
    const touch = glides.get(s);
    if (touch === undefined) return;
    glides.delete(s);
    settle(s, touch);
  },
};
