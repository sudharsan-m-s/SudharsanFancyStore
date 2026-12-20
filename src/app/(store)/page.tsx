import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck, Store, Tag } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import ProductCard from "@/components/store/ProductCard";
import { Category, Product } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createServerSupabaseClient();

  const [
    { data: categories },
    { data: featured },
    { data: newArrivals },
    { data: bestSellers },
    { data: offers },
    { data: latest },
  ] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
    supabase.from("products").select("*, category:categories(*)").eq("is_active", true).eq("is_featured", true).limit(4),
    supabase.from("products").select("*, category:categories(*)").eq("is_active", true).eq("is_new_arrival", true).limit(4),
    supabase.from("products").select("*, category:categories(*)").eq("is_active", true).eq("is_best_seller", true).limit(4),
    supabase.from("products").select("*, category:categories(*)").eq("is_active", true).eq("is_special_offer", true).limit(4),
    supabase.from("products").select("*, category:categories(*)").eq("is_active", true).order("created_at", { ascending: false }).limit(8),
  ]);

  const sections = [
    { title: "Featured Collection", subtitle: "Handpicked Signatures", items: (featured || []) as Product[], href: "/shop?flag=featured" },
    { title: "New Arrivals", subtitle: "Fresh on Our Shelves", items: (newArrivals || []) as Product[], href: "/shop?flag=new" },
    { title: "Best Sellers", subtitle: "Customer Favorites", items: (bestSellers || []) as Product[], href: "/shop?flag=bestseller" },
    { title: "Special Offers", subtitle: "Limited Time Value", items: (offers || []) as Product[], href: "/shop?flag=offer" },
  ].filter((s) => s.items.length > 0);

  const latestList = (latest || []) as Product[];
  const categoryList = (categories || []) as Category[];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-plum via-purple-deep to-purple-royal text-ivory-50">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#E5C76B_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-gold-light uppercase">
              <Sparkles size={14} /> Established Retail Landmark • 2,000+ Treasures
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-6xl">
              Timeless Fancy, Beauty &amp; <span className="text-gold-light">Heritage Decor</span>
            </h1>
            <p className="max-w-xl text-base text-ivory-200/90 sm:text-lg">
              From bridal bangles and boutique cosmetics to handcrafted antique brassware, school essentials,
              and festive gift hampers—delivered home or ready for express store pickup.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-purple-plum shadow-gold transition hover:bg-gold-light">
                Explore Catalogue <ArrowRight size={16} />
              </Link>
              <Link href="/shop?flag=offer" className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-7 py-3.5 text-sm font-semibold text-ivory-50 transition hover:bg-white/10">
                Festive Offers
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <Link href="/shop?category=fancy-accessories" className="block rounded-2xl border border-gold/30 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15">
                <p className="font-serif text-2xl font-bold text-gold-light">Bridal &amp; Fancy</p>
                <p className="mt-1 text-xs text-ivory-200">Statement jhumkas, bangles &amp; hair adornments</p>
              </Link>
              <Link href="/shop?category=antiques-decor" className="block rounded-2xl border border-gold/30 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15">
                <p className="font-serif text-2xl font-bold text-gold-light">Antiques</p>
                <p className="mt-1 text-xs text-ivory-200">Pure brass diyas &amp; vintage tabletop accents</p>
              </Link>
            </div>
            <div className="mt-8 space-y-4">
              <Link href="/shop?category=cosmetics-beauty" className="block rounded-2xl border border-gold/30 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15">
                <p className="font-serif text-2xl font-bold text-gold-light">Cosmetics</p>
                <p className="mt-1 text-xs text-ivory-200">Authentic beauty, fragrances &amp; skincare</p>
              </Link>
              <Link href="/shop?category=gifts-curios" className="block rounded-2xl border border-gold/30 bg-white/10 p-6 backdrop-blur-sm transition hover:bg-white/15">
                <p className="font-serif text-2xl font-bold text-gold-light">Gifts &amp; Art</p>
                <p className="mt-1 text-xs text-ivory-200">Stationery, school kits &amp; bespoke hampers</p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-gold/20 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 py-6 md:grid-cols-4">
          <div className="flex items-center gap-3 text-sm font-medium text-slate-700"><ShieldCheck className="shrink-0 text-purple-deep" /> 100% Authentic Retail Stock</div>
          <div className="flex items-center gap-3 text-sm font-medium text-slate-700"><Truck className="shrink-0 text-purple-deep" /> Cash on Delivery Available</div>
          <div className="flex items-center gap-3 text-sm font-medium text-slate-700"><Store className="shrink-0 text-purple-deep" /> 1-Hour Express Store Pickup</div>
          <div className="flex items-center gap-3 text-sm font-medium text-slate-700"><Tag className="shrink-0 text-purple-deep" /> GST Billed Fair Pricing</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Departments</p>
            <h2 className="font-serif text-3xl font-bold text-purple-deep">Shop by Category</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-purple-deep hover:underline">View Full Catalogue →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categoryList.map((cat) => (
            <Link key={cat.id} href={`/shop?category=${cat.slug}`} className="group rounded-2xl border border-gold/25 bg-white p-5 shadow-card transition hover:-translate-y-1 hover:border-purple-deep">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-purple-soft font-serif text-xl font-bold text-purple-deep group-hover:bg-purple-deep group-hover:text-gold-light">
                {cat.name[0]}
              </div>
              <h3 className="font-serif text-lg font-bold text-slate-900">{cat.name}</h3>
              <p className="mt-1 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-purple-deep to-purple-royal p-8 text-ivory-50 md:flex-row md:p-12">
          <div>
            <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-purple-plum">SPECIAL OFFERS</span>
            <h3 className="mt-3 font-serif text-3xl font-bold">Festive Gift Hampers &amp; Bridal Combos</h3>
            <p className="mt-1 text-sm text-ivory-200">Save up to 25% on curated cosmetic sets, brass lamps &amp; return gifts.</p>
          </div>
          <Link href="/shop?flag=offer" className="shrink-0 rounded-full bg-gold px-7 py-3 text-sm font-bold text-purple-plum hover:bg-gold-light">
            Shop Special Offers
          </Link>
        </div>
      </section>

      {sections.length > 0 ? (
        sections.map((sec) => (
          <section key={sec.title} className="mx-auto max-w-7xl px-6 py-12">
            <div className="mb-7 flex items-end justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">{sec.subtitle}</p>
                <h2 className="font-serif text-3xl font-bold text-purple-deep">{sec.title}</h2>
              </div>
              <Link href={sec.href} className="text-sm font-semibold text-purple-deep hover:underline">See All →</Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {sec.items.map((p: Product) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        ))
      ) : latestList.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Store Showcase</p>
              <h2 className="font-serif text-3xl font-bold text-purple-deep">Latest Products</h2>
            </div>
            <Link href="/shop" className="text-sm font-semibold text-purple-deep hover:underline">Browse All →</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {latestList.map((p: Product) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-6 py-12">
          <div className="rounded-3xl border border-gold/30 bg-white p-10 text-center shadow-card">
            <h2 className="font-serif text-2xl font-bold text-purple-deep">Catalogue Ready for Products</h2>
            <p className="mt-2 text-sm text-slate-600">Sign in as Admin and add products or upload CSV inventory in /admin/inventory.</p>
            <Link href="/shop" className="mt-5 inline-block rounded-full bg-purple-deep px-6 py-2.5 text-sm font-semibold text-gold-light">Open Catalogue</Link>
          </div>
        </section>
      )}
    </div>
  );
}
