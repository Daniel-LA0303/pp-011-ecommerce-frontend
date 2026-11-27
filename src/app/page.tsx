"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingBag, Star,ArrowLeft, ArrowRight, Watch, Speaker, Briefcase, Lamp, PenTool} from "lucide-react";
import ProductCard from "@/features/products/components/ProductCard";
import FooterPublicLayout from "@/shared/ui/layouts/footer-public-layout";


export interface DataProduct {
  featured: Product[];
  categories: Category[];
  miniShop: Product[];
}

/* ============================================================
   FAKE BACKEND
   Replace with a real fetch later (features/products/api)
   ============================================================ */
const fakeFetchHome = () =>
  new Promise<DataProduct>((resolve) =>
    setTimeout(
      () =>
        resolve({
          featured: [
            {
              productId: "a1f0c6de-0001-4b1a-9a10-111111111111",
              name: "Field Chrono 38",
              description: "Brushed steel case with matte dial.",
              price: 280, averageRating: 4.6, totalReviews: 18,
              isPromo: false, discountPercentage: 0, discountedPrice: 280, promoEndsAt: null,
              isNew: true, image: "/products/watch.jpg", sku: "WCH-038",
              inventoryStatus: true, createdAt: "2026-11-20T10:00:00", quantity: 24,
              categories: ["Watches"],
            },
            {
              productId: "a1f0c6de-0002-4b1a-9a10-222222222222",
              name: "Monolith Desk Speaker",
              description: "Anodized aluminum with warm acoustics.",
              price: 400, averageRating: 4.8, totalReviews: 132,
              isPromo: true, discountPercentage: 15, discountedPrice: 340, promoEndsAt: "2026-12-01T23:59:00",
              isNew: false, image: "/products/speaker.jpg", sku: "AUD-210",
              inventoryStatus: true, createdAt: "2026-06-02T10:00:00", quantity: 40,
              categories: ["Audio", "Home"],
            },
            {
              productId: "a1f0c6de-0003-4b1a-9a10-333333333333",
              name: "Canvas Weekender Tote",
              description: "Heavyweight sand canvas with bridle trim.",
              price: 215, averageRating: 4.4, totalReviews: 9,
              isPromo: false, discountPercentage: 0, discountedPrice: 215, promoEndsAt: null,
              isNew: false, image: "/products/tote.jpg", sku: "BAG-075",
              inventoryStatus: true, createdAt: "2026-03-14T10:00:00", quantity: 3,
              categories: ["Bags"],
            },
          ],
          categories: [
            { name: "Watches", count: 14, icon: "watch" },
            { name: "Audio", count: 9, icon: "speaker" },
            { name: "Bags", count: 11, icon: "bag" },
            { name: "Home", count: 18, icon: "lamp" },
            { name: "Accessories", count: 16, icon: "pen" },
          ],
          miniShop: [
            {
              productId: "a1f0c6de-0004-4b1a-9a10-444444444444",
              name: "Opal Table Lamp",
              description: "Spun aluminum with warm glass.",
              price: 195, averageRating: 4.7, totalReviews: 61,
              isPromo: false, discountPercentage: 0, discountedPrice: 195, promoEndsAt: null,
              isNew: false, image: "/products/lamp.jpg", sku: "HOM-044",
              inventoryStatus: true, createdAt: "2026-01-10T10:00:00", quantity: 30,
              categories: ["Home"],
            },
            {
              productId: "a1f0c6de-0005-4b1a-9a10-555555555555",
              name: "Gooseneck Kettle",
              description: "Matte steel with walnut handle.",
              price: 145, averageRating: 4.5, totalReviews: 22,
              isPromo: false, discountPercentage: 0, discountedPrice: 145, promoEndsAt: null,
              isNew: false, image: "/products/kettle.jpg", sku: "HOM-051",
              inventoryStatus: false, createdAt: "2025-11-10T10:00:00", quantity: 0,
              categories: ["Home"],
            },
            {
              productId: "a1f0c6de-0006-4b1a-9a10-666666666666",
              name: "Stone Catchall",
              description: "Hand-honed stone desk tray.",
              price: 80, averageRating: 4.2, totalReviews: 7,
              isPromo: true, discountPercentage: 15, discountedPrice: 68, promoEndsAt: "2026-11-30T23:59:00",
              isNew: false, image: "/products/catchall.jpg", sku: "ACC-012",
              inventoryStatus: true, createdAt: "2026-02-10T10:00:00", quantity: 50,
              categories: ["Accessories"],
            },
          ],
        }),
      400
    )
  );

/* ============================================================
   HELPERS
   ============================================================ */
//const navLinks = ["Home", "Products", "New In", "Stories"];

const categoryIcons = {
  watch: Watch,
  speaker: Speaker,
  bag: Briefcase,
  lamp: Lamp,
  pen: PenTool,
};




// The backend sends flags; the frontend decides which badge to show (first match wins)
const getBadge = (p: Product) => {
  if (!p.inventoryStatus) return { label: "Sold out", style: "bg-disabled text-muted" };
  if (p.isPromo) return { label: `-${Math.round(p.discountPercentage)}%`, style: "bg-ter text-primary" };
  if (p.isNew) return { label: "New", style: "bg-badge-new text-on-badge-new" };
  if (p.quantity <= 5) return { label: "Limited", style: "bg-badge-limited text-on-badge-limited" };
  if (p.totalReviews >= 50) return { label: "Popular", style: "bg-badge-popular text-on-badge-popular" };
  return null;
};



/* ============================================================
   HOME PAGE
   ============================================================ */
export default function HomePage() {

  // --- UI state ---
  const [data, setData] = useState<DataProduct | null>(null);
  

  // useRef: reference to a DOM element without triggering a re-render.
  // Used to move the scroll of the category carousel.
  const stripRef = useRef<HTMLDivElement>(null);

  // Initial data load (fake backend call)
  useEffect(() => {
    fakeFetchHome().then(setData);
  }, []);



  // Scrolls the category carousel: -1 = left, 1 = right
  const scrollStrip = (dir: -1 | 1) => {
    stripRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };


  if (!data) {
    return <p className="p-8 text-body-md text-muted">Loading...</p>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-primary text-ter">

      <main className="flex-1">
        {/* ======================= HERO ======================= */}
        <section className="bg-sub py-20 lg:py-24">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 text-center lg:px-8">
            <h1 className="max-w-3xl text-balance text-display-lg-mobile tracking-tight md:text-display-lg">
              Little joys, everywhere you go
            </h1>
            <p className="max-w-xl text-pretty text-body-md text-muted">
              Thoughtfully crafted objects for daily rituals, quiet workspaces, and unhurried travel. Built to age with grace.
            </p>
            <a href="#" className="mt-2 rounded-full bg-ter px-7 py-3 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90">
              Explore products
            </a>
          </div>
        </section>

        {/* ======================= FEATURED =======================
            Could be a component: <FeaturedProducts /> with <ProductCard /> */}
        <section className="bg-primary py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-headline-lg">Featured objects</h2>
                <p className="mt-1 text-body-md text-muted">Three quiet arrivals selected for the season.</p>
              </div>
              <a href="#" className="text-label-lg transition-colors duration-200 hover:text-muted">View all</a>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {data.featured.map((p) => {
                const badge = getBadge(p);
                return (
                  // ProductCard
                  <ProductCard 
                    p={p}
                    badge={badge}
                  />
                );
              })}
            </div>
          </div>
        </section>

        {/* ======================= CATEGORIES =======================
            Could be a component: <CategoryStrip />
            (Assumes a separate categories endpoint; the product DTO only has names) */}
        <section className="bg-sub py-16">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-8 flex items-center justify-between gap-4">
              <h2 className="text-headline-md">Browse by category</h2>
              <div className="flex gap-2">
                <button onClick={() => scrollStrip(-1)} aria-label="Previous" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary transition-colors duration-200 hover:bg-hover">
                  <ArrowLeft size={20} />
                </button>
                <button onClick={() => scrollStrip(1)} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-primary transition-colors duration-200 hover:bg-hover">
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>

            {/* snap-x + snap-start = scroll "snaps" card by card */}
            <div ref={stripRef} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
              {data.categories.map((c) => {
                const Icon = categoryIcons[c.icon];
                return (
                  <a key={c.name} href="#" className="flex flex-1 snap-start flex-col justify-between gap-6 rounded-2xl border border-border bg-primary p-6 transition-colors duration-200 hover:border-selected">
                    <Icon size={24} />
                    <div>
                      <h3 className="text-title-md">{c.name}</h3>
                      <p className="text-body-md text-muted">{c.count} objects</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* ======================= MEDIA AND CONTENT =======================
            Could be a component: <EditorialSection /> */}
        <section className="bg-primary py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <img
                  src="/products/editorial.jpg"
                  alt="Sunlit studio desk"
                  className="h-full  w-full rounded-2xl bg-sub object-cover"
                />
              </div>

              {/* Mini shop */}
              <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-primary p-6 lg:col-span-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-title-lg">Studio Shop</h2>
                    <p className="mt-0.5 text-body-md text-muted">Objects from our Autumn Workspace edit.</p>
                  </div>
                  <span className="flex items-center gap-2 rounded-full bg-sub px-4 py-1.5 text-label-sm tabular-nums">
                    <ShoppingBag size={16} />
                    Cart · {8}
                  </span>
                </div>

                <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1">
                  {data.miniShop.map((p) => {
                    const badge = getBadge(p);
                    return (
                      <article key={p.productId} className="flex flex-1 snap-start flex-col overflow-hidden rounded-2xl border border-border bg-primary transition-colors duration-200 hover:border-selected">
                        <div className="relative aspect-square overflow-hidden bg-sub">
                          {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
                          {/* Badge floating over the image */}
                          {badge && (
                            <span className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-label-sm ${badge.style}`}>
                              {badge.label}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 p-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-title-md">{p.name}</h3>
                            nothing
                          </div>
                          <p className="line-clamp-1 text-body-md text-muted">{p.description}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ======================= FOOTER =======================
          Could be a component: <Footer /> */}
      <FooterPublicLayout />

      
    </div>
  );
}