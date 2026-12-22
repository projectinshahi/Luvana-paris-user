// "use client";

// import { useState } from "react";
// import { useTranslation } from "react-i18next";
// import { useRouter } from "next/navigation";



// type Brand = {
//   name: string;
//   sub?: string[];
// };

// type MenuItem = {
//   key: string;
//   brands?: Brand[];
// };

// export default function CategoryBar() {
//   const { t, i18n } = useTranslation('common');
//   const [openMenu, setOpenMenu] = useState<string | null>(null);
//   const [openSub, setOpenSub] = useState<string | null>(null);
//   // const [selectedItem, setSelectedItem] = useState<string>("New");
//   const [selectedItem, setSelectedItem] = useState<string>("new");

//   const isRTL = i18n.language === 'ar';
//   const router = useRouter();

//   const menu: MenuItem[] = [
//     {
//       key: "new",
//       brands: [
//         { name: "L'Oréal", sub: ["Estée Lauder", "MAC"] },
//         { name: "Maybelline", sub: ["Clinique", "Fenty Beauty"] },
//       ],
//     },
//     { key: "brands" },
//     { key: "makeup" },
//     { key: "skincare" },
//     { key: "haircare" },
//     { key: "fragrance" },
//     { key: "bodycare" },
//     { key: "toolsBrushes" },
//   ];
//   const routeMap: Record<string, string> = {
//     new: "/",
//     brands: "/brands",
//     makeup: "/makeup",
//     skincare: "/skincare",
//     haircare: "/haircare",
//     fragrance: "/fragrance",
//     bodycare: "/bodycare",
//     toolsBrushes: "/tools-brushes",
//   };

//   const handleClick = (key: string) => {
//     console.log('Clicked key:', key);
//     console.log('Route:', routeMap[key]);
//     setSelectedItem(key);
//     const route = routeMap[key];
//     if (route) {
//       console.log('Navigating to:', route);
//       router.push(route);
//     } else {
//       console.log('No route found for key:', key);
//     }
//   };

//   return (
//     <div className="w-full bg-black relative z-10">
//       {/* ================= DESKTOP ================= */}
//       <div
//         className={`hidden md:flex justify-center gap-6 py-4 text-ink-soft px-4 ${
//           isRTL ? "" : ""
//         }`}
//       >
//         {menu.map((item) => {
//           const label = t(`categories.${item.key}`);

//           return (
//             <div
//               key={item.key}
//               className="relative"
//               onMouseEnter={() => setOpenMenu(item.key)}
//               onMouseLeave={() => {
//                 setOpenMenu(null);
//                 setOpenSub(null);
//               }}
//             >
//               {/* TOP BUTTON */}
//               <button
//                 onClick={() => handleClick(item.key)}
//                 className={`px-6 py-2 rounded-full text-sm font-medium transition duration-300 border-2
//                   ${
//                     selectedItem === item.key
//                       ? "text-gold-dark border-gold bg-champagne"
//                       : "text-ink-soft border-transparent hover:text-gold-dark"
//                   }
//                 `}
//               >
//                 {label}
//               </button>

//               {/* FIRST DROPDOWN */}
//               {item.brands && openMenu === item.key && (
//                 <div
//                   className={`absolute top-full mt-2 ${
//                     isRTL
//                       ? "right-1/2 translate-x-1/2"
//                       : "left-1/2 -translate-x-1/2"
//                   } bg-[#1a1a1a] border border-[#C9A24D] rounded-lg shadow-xl min-w-60`}
//                 >
//                   {item.brands.map((brand) => (
//                     <div
//                       key={brand.name}
//                       className={`relative px-5 py-3 hover:bg-[#2a2a2a] cursor-pointer flex justify-between items-center border-b border-gray-700 last:border-b-0 ${
//                         isRTL ? "" : ""
//                       }`}
//                       onMouseEnter={() => setOpenSub(brand.name)}
//                     >
//                       <span className="text-sm">{brand.name}</span>
//                       <span className="text-[#C9A24D]">
//                         {isRTL ? "‹" : "›"}
//                       </span>

//                       {/* SUB DROPDOWN */}
//                       {brand.sub && openSub === brand.name && (
//                         <div
//                           className={`absolute top-0 ${
//                             isRTL ? "right-full mr-2" : "left-full ml-2"
//                           } bg-[#1a1a1a] border border-[#C9A24D] rounded-lg shadow-xl min-w-52`}
//                         >
//                           {brand.sub.map((sub) => (
//                             <div
//                               key={sub}
//                               className="px-5 py-3 hover:bg-[#2a2a2a] text-sm border-b border-gray-700 last:border-b-0"
//                             >
//                               {sub}
//                             </div>
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           );
//         })}
//       </div>

//       {/* ================= MOBILE ================= */}
//       <div className="md:hidden overflow-x-auto py-3 px-3">
//         <div
//           className={`flex gap-3 whitespace-nowrap ${
//             isRTL ? "" : ""
//           }`}
//         >
//           {menu.map((item) => {
//             const label = t(`categories.${item.key}`);

//             return (
//               <button
//                 key={item.key}
//                 onClick={(e) => {
//                   e.preventDefault();
//                   e.stopPropagation();
//                   handleClick(item.key);
//                 }}
//                 type="button"
//                 className={`px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer
//                   ${
//                     selectedItem === item.key
//                       ? "text-[#C9A24D] border-[#C9A24D]"
//                       : "text-white border-transparent"
//                   }
//                 `}
//               >
//                 {label}
//               </button>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// }
"use client";

import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { getHome } from "@/lib/homeData";

type Category = {
  _id: string;
  nameEnglish: string;
  nameArabic: string;
  status: string;
};

type Brand = {
  _id: string;
  nameEnglish: string;
  nameArabic: string;
  status: string;
};

// One swipeable row at every width: native scrolling (touch, trackpad, keyboard focus),
// no scrollbar, never wrapping however many categories the admin adds. pan-y stays
// allowed so a vertical swipe that starts on the bar still scrolls the page.
const ROW =
  "flex flex-nowrap overflow-x-auto overflow-y-hidden scroll-smooth touch-pan-x touch-pan-y [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const DROPDOWN_W = 320; // w-80; narrower screens get the viewport minus 1rem each side

// Admin-entered names come in mixed case ("Skin care", "NAIL CARE"); show them alike.
const sentenceCase = (s: string) => {
  const t = s.trim().toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function CategoryBar({ initialData }: { initialData?: any }) {
  const { i18n } = useTranslation("common");
  const router = useRouter();

  const [selectedItem, setSelectedItem] = useState<string>("new");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [dropdownLeft, setDropdownLeft] = useState(16);

  const [categories, setCategories] = useState<Category[]>(() =>
    ((initialData?.categories as Category[] | undefined) ?? []).filter((c) => c.status === "active")
  );
  const [brands, setBrands] = useState<Brand[]>(() =>
    ((initialData?.brands as Brand[] | undefined) ?? []).filter((b) => b.status === "active")
  );

  const isRTL = i18n.language === "ar";
  const catLabel = (cat: Category) => (isRTL ? cat.nameArabic : sentenceCase(cat.nameEnglish));

  const barRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const brandsBtnRef = useRef<HTMLButtonElement>(null); // mobile row
  const brandsBtnDesktopRef = useRef<HTMLButtonElement>(null); // md+ row

  // ================= FETCH DATA =================
  useEffect(() => {
    if (initialData) return;
    const fetchHomeData = async () => {
      try {
        const data = await getHome();

        const activeCategories = data.categories.filter(
          (cat: Category) => cat.status === "active"
        );

        const activeBrands = data.brands.filter(
          (brand: Brand) => brand.status === "active"
        );

        setCategories(activeCategories);
        setBrands(activeBrands);
      } catch (error) {
        console.error("Error fetching home data:", error);
      }
    };

    fetchHomeData();
  }, [initialData]);

  // Keep the selected pill fully in view, scrolling only the pill row (scrollIntoView
  // also scrolled the page down to the row on load whenever it sat below the fold).
  useEffect(() => {
    const row = categoryScrollRef.current;
    const el = row?.querySelector<HTMLElement>('[data-active="true"]');
    if (!row || !el) return;
    const gap = parseFloat(getComputedStyle(row).scrollPaddingInlineStart) || 0; // the safe edge gap
    const r = el.getBoundingClientRect();
    const b = row.getBoundingClientRect();
    const dx = r.left < b.left + gap ? r.left - b.left - gap : r.right > b.right - gap ? r.right - b.right + gap : 0;
    if (dx) row.scrollTo({ left: row.scrollLeft + dx, behavior: "smooth" });
  }, [selectedItem, categories]);

 
const handleClick = (key: string) => {
  setSelectedItem(key);
  setOpenMenu(null);

  if (key === "new") {
    router.push("/");
  } else if (key === "brands") {
    router.push("/brands");
  } else {
    // ✅ Correct format
    router.push(`/brands?category=${key}`);
  }
};

  // The Brands menu lives outside both scrolling rows (they would clip it), under the
  // whole bar: centred on the visible Brands tab, then clamped 1rem inside the screen
  // edges so every brand name shows in full at any width, LTR or RTL.
  const updateDropdownPosition = () => {
    const bar = barRef.current;
    const btn = [brandsBtnRef.current, brandsBtnDesktopRef.current].find((b) => b?.offsetWidth);
    if (!bar || !btn) return;
    const width = bar.clientWidth;
    const w = Math.min(DROPDOWN_W, width - 32);
    const b = btn.getBoundingClientRect();
    const center = b.left + b.width / 2 - bar.getBoundingClientRect().left;
    setDropdownLeft(Math.min(Math.max(center - w / 2, 16), width - 16 - w));
  };

  useLayoutEffect(() => {
    if (openMenu !== "brands") return;
    updateDropdownPosition();
    window.addEventListener("resize", updateDropdownPosition);
    return () => window.removeEventListener("resize", updateDropdownPosition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMenu]);

  const pill = (active: boolean) =>
    active ? "text-gold-dark border-gold bg-champagne" : "text-ink-soft border-transparent hover:text-gold-dark";

  return (
    <div ref={barRef} className="w-full bg-cream border-b border-line relative z-30">
      {/* ================= DESKTOP ================= */}
      {/* justify-center-safe: centred while the tabs fit, start-aligned (so the first
          one stays reachable) once they overflow and the row scrolls. */}
      <div
        onScroll={updateDropdownPosition}
        className={`hidden md:flex justify-center-safe gap-x-6 py-4 text-ink-soft px-4 ${ROW}`}
      >
        {/* ===== NEW ===== */}
        <div className="shrink-0">
          <button
            onClick={() => handleClick("new")}
            className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition duration-300 border focus:outline-none focus:ring-0 ${pill(selectedItem === "new")}`}
          >
            {isRTL ? "جديد" : "New"}
          </button>
        </div>

        {/* ===== BRANDS ===== (its menu is rendered below the bar) */}
        <div className="shrink-0">
          <button
            ref={brandsBtnDesktopRef}
            aria-expanded={openMenu === "brands"}
            onClick={() => {
              setSelectedItem("brands");
              setOpenMenu(openMenu === "brands" ? null : "brands");
            }}
            className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition duration-300 border ${pill(selectedItem === "brands")}`}
          >
            {isRTL ? "العلامات التجارية" : "Brands"}
          </button>
        </div>

        {/* ===== DYNAMIC CATEGORIES ===== */}
        {categories.map((cat) => (
          <div key={cat._id} className="shrink-0">
            <button
              onClick={() => handleClick(cat._id)}
              className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition duration-300 border ${pill(selectedItem === cat._id)}`}
            >
              {catLabel(cat)}
            </button>
          </div>
        ))}
      </div>

      {/* ================= MOBILE ================= */}
      <div className="md:hidden">
        <div
          ref={categoryScrollRef}
          onScroll={updateDropdownPosition}
          role="tablist"
          aria-label={isRTL ? "الفئات" : "Categories"}
          // py inside the scroller: overflow-x-auto also clips overflow-y, so vertical padding
          // must live here or the pill border/focus-ring gets cut top & bottom.
          className={`gap-2.5 select-none px-4 py-2.5 overscroll-x-contain ${ROW}`}
          style={{
            scrollPaddingInline: '1rem', // safe gap so the selected pill never sits flush with an edge
          }}
        >
          <button
            onClick={() => handleClick("new")}
            role="tab"
            aria-selected={selectedItem === "new"}
            data-active={selectedItem === "new"}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pill(selectedItem === "new")}`}
          >
            {isRTL ? "جديد" : "New"}
          </button>

          {/* Mobile Brands Button */}
          <button
            ref={brandsBtnRef}
            role="tab"
            aria-selected={selectedItem === "brands"}
            aria-expanded={openMenu === "brands"}
            data-active={selectedItem === "brands"}
            onClick={() => {
              if (openMenu === "brands") {
                router.push("/brands");
                setOpenMenu(null);
              } else {
                setSelectedItem("brands");
                setOpenMenu("brands");
              }
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pill(selectedItem === "brands")}`}
          >
            {isRTL ? "العلامات التجارية" : "Brands"}
          </button>

          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => handleClick(cat._id)}
              role="tab"
              aria-selected={selectedItem === cat._id}
              data-active={selectedItem === cat._id}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${pill(selectedItem === cat._id)}`}
            >
              {catLabel(cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Brands menu (both rows): outside the scrollers, clamped inside the viewport */}
      {openMenu === "brands" && (
        <div
          className="absolute top-full mt-1 z-[70] w-80 max-w-[calc(100vw-2rem)] bg-card border border-line rounded-xl shadow-luxury max-h-[50vh] md:max-h-96 overflow-y-auto dropdown-slide-down"
          style={{ left: `${dropdownLeft}px` }}
        >
          {brands.map((brand) => (
            <div
              key={brand._id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedItem("brands");
                setOpenMenu(null);
                router.push(`/brands?brand=${brand._id}`);
              }}
              dir={isRTL ? "rtl" : "ltr"}
              className="px-5 py-3 hover:bg-champagne cursor-pointer text-sm font-medium text-ink hover:text-gold-dark border-b border-line last:border-b-0 transition-colors text-start break-words"
            >
              {isRTL ? brand.nameArabic : brand.nameEnglish}
            </div>
          ))}
        </div>
      )}

      <style>{`
        /* Prevent selection while dragging */
        .select-none {
          user-select: none;
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
        }

        /* Smooth transitions */
        .transition-all {
          transition-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* Dropdown Animations */
        @keyframes dropdownSlideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .dropdown-slide-down {
          animation: dropdownSlideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
