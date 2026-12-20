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
    <div className="bg-porcelain text-ink">
      <section className="relative isolate overflow-hidden border-b border-sapphire/10 bg-[radial-gradient(ellipse_at_75%_20%,#E2ECF7_0%,transparent_42%),linear-gradient(135deg,#F6F9FC_0%,#FFFFFF_65%)]">
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full border border-cobalt/10" />
        <div className="pointer-events-none absolute -right-10 top-24 h-64 w-64 rounded-full border border-cobalt/10" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-28">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-sapphire/15 bg-white/75 px-4 py-2 text-[10px] font-bold uppercase tracking-[.24em] text-cobalt shadow-sm">
              <Sparkles size={13} /> The art of thoughtful gifting
            </span>
            <h1 className="mt-7 font-serif text-5xl font-medium leading-[.98] tracking-tight text-sapphire sm:text-7xl">
              Little things.<br /><em className="font-medium text-cobalt">Lasting impressions.</em>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-7 text-steel sm:text-base">
              A considered collection of adornments, beauty essentials, keepsakes and everyday finds, selected to make ordinary moments feel special.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="inline-flex items-center gap-3 rounded-full bg-sapphire px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-cobalt">
                Explore the collection <ArrowRight size={15} />
              </Link>
              <Link href="/shop?flag=offer" className="inline-flex items-center gap-2 rounded-full border border-sapphire/20 bg-white/70 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-sapphire transition hover:border-cobalt hover:text-cobalt">
                Discover offers
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-sapphire/10 pt-5 text-[11px] font-semibold uppercase tracking-[.16em] text-steel">
              <span>01 / Accessories</span><span>02 / Beauty</span><span>03 / Keepsakes</span>
            </div>
          </div>
          <div className="grid min-h-[430px] grid-cols-2 grid-rows-2 gap-3 sm:gap-4">
            <Link href="/shop?category=fancy-accessories" className="group relative row-span-2 flex flex-col justify-between overflow-hidden rounded-[2rem] border border-sapphire/10 bg-[#E2ECF7] p-6 sm:p-8">
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-cobalt">01 / Signature edit</span>
              <div className="relative">
                <div className="mb-5 flex h-28 w-28 items-center justify-center rounded-full border border-cobalt/20 bg-white/60 text-5xl text-sapphire transition duration-500 group-hover:rotate-6 group-hover:scale-105">✳</div>
                <h2 className="font-serif text-3xl leading-none text-sapphire sm:text-4xl">Fancy<br />Accessories</h2>
                <p className="mt-3 max-w-[190px] text-xs leading-5 text-steel">Finishing touches for every version of you.</p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-cobalt">Explore edit <ArrowRight size={14}/></span>
              </div>
            </Link>
            <Link href="/shop?category=cosmetics-beauty" className="group flex flex-col justify-between rounded-[2rem] border border-sapphire/10 bg-white p-5 transition hover:-translate-y-1 hover:border-cobalt/30 sm:p-6">
              <span className="text-[10px] font-bold uppercase tracking-[.18em] text-steel">02 / Beauty</span>
              <div><span className="text-3xl text-cobalt">◌</span><h3 className="mt-4 font-serif text-2xl text-sapphire">Cosmetics</h3><p className="mt-1 text-xs text-steel">Everyday rituals, elevated.</p></div>
            </Link>
            <Link href="/shop?category=antiques-decor" className="group flex flex-col justify-between rounded-[2rem] border border-sapphire/10 bg-sapphire p-5 text-white transition hover:-translate-y-1 sm:p-6">
              <span className="text-[10px] font-bold uppercase tracking-[.18em] text-sky-200">03 / Objects</span>
              <div><span className="text-3xl text-sky-200">◇</span><h3 className="mt-4 font-serif text-2xl">Antiques</h3><p className="mt-1 text-xs text-slate-300">Character in every detail.</p></div>
            </Link>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-8 gap-y-3 border-t border-sapphire/10 px-6 py-5 text-[10px] font-semibold uppercase tracking-[.16em] text-steel">
          <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-cobalt"/> Authentic retail stock</span>
          <span className="flex items-center gap-2"><Truck size={14} className="text-cobalt"/> Delivery & store pickup</span>
          <span className="flex items-center gap-2"><Store size={14} className="text-cobalt"/> A local retail landmark</span>
          <span className="flex items-center gap-2"><Tag size={14} className="text-cobalt"/> GST billed pricing</span>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-cobalt">Explore the store</p><h2 className="mt-2 font-serif text-4xl text-sapphire sm:text-5xl">A place for every little thing.</h2></div>
          <Link href="/shop" className="hidden items-center gap-2 pb-2 text-xs font-bold text-cobalt sm:flex">All departments <ArrowRight size={14}/></Link>
        </div>
        <div className="grid gap-3 md:grid-cols-4 md:grid-rows-2">
          <Link href="/shop?category=stationery-school" className="group flex min-h-52 flex-col justify-between rounded-[1.75rem] border border-sapphire/10 bg-[#EDF3FA] p-6 transition hover:bg-[#E2ECF7] md:col-span-2 md:row-span-2 md:min-h-[430px] md:p-9">
            <span className="text-[10px] font-bold uppercase tracking-[.2em] text-cobalt">The everyday edit / 01</span>
            <div><span className="text-4xl text-sapphire">✎</span><h3 className="mt-5 font-serif text-4xl text-sapphire">Stationery<br/> & essentials</h3><p className="mt-3 max-w-xs text-sm leading-6 text-steel">Useful objects, thoughtful details and little sparks of inspiration.</p><span className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-cobalt">Browse collection <ArrowRight size={14}/></span></div>
          </Link>
          <Link href="/shop?category=cosmetics-beauty" className="flex min-h-48 flex-col justify-between rounded-[1.75rem] border border-sapphire/10 bg-white p-6 transition hover:-translate-y-1 hover:border-cobalt/30"><span className="text-[10px] font-bold uppercase tracking-[.2em] text-steel">02 / Beauty</span><div><h3 className="font-serif text-2xl text-sapphire">Cosmetics</h3><span className="mt-2 text-xs text-cobalt">Discover more ↗</span></div></Link>
          <Link href="/shop?category=antiques-decor" className="flex min-h-48 flex-col justify-between rounded-[1.75rem] border border-sapphire/10 bg-[#E2ECF7] p-6 transition hover:-translate-y-1"><span className="text-[10px] font-bold uppercase tracking-[.2em] text-steel">03 / Heritage</span><div><h3 className="font-serif text-2xl text-sapphire">Antiques</h3><span className="mt-2 text-xs text-cobalt">Discover more ↗</span></div></Link>
          <Link href="/shop?category=fancy-accessories" className="flex min-h-48 flex-col justify-between rounded-[1.75rem] border border-sapphire/10 bg-sapphire p-6 text-white transition hover:-translate-y-1"><span className="text-[10px] font-bold uppercase tracking-[.2em] text-sky-200">04 / Adornment</span><div><h3 className="font-serif text-2xl">Fancy accessories</h3><span className="mt-2 text-xs text-sky-200">Discover more ↗</span></div></Link>
          <Link href="/shop?category=gifts-curios" className="flex min-h-48 flex-col justify-between rounded-[1.75rem] border border-sapphire/10 bg-white p-6 transition hover:-translate-y-1 hover:border-cobalt/30"><span className="text-[10px] font-bold uppercase tracking-[.2em] text-steel">05 / Giving</span><div><h3 className="font-serif text-2xl text-sapphire">Gifts & curios</h3><span className="mt-2 text-xs text-cobalt">Discover more ↗</span></div></Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-sapphire px-7 py-9 text-white sm:flex sm:items-center sm:justify-between sm:px-12 sm:py-11">
          <div className="pointer-events-none absolute -right-8 -top-24 h-72 w-72 rounded-full border border-white/10"/><div className="relative"><span className="text-[10px] font-bold uppercase tracking-[.24em] text-sky-200">A little something extra</span><h3 className="mt-3 font-serif text-3xl sm:text-4xl">Festive finds, thoughtfully priced.</h3><p className="mt-2 text-sm text-slate-300">Explore curated offers across gifts, beauty and accessories.</p></div>
          <Link href="/shop?flag=offer" className="relative mt-6 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-sapphire transition hover:bg-sky-100 sm:mt-0">Shop special offers <ArrowRight size={14}/></Link>
        </div>
      </section>

      {sections.length > 0 ? sections.map((sec) => (
        <section key={sec.title} className="mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8 flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.22em] text-cobalt">{sec.subtitle}</p><h2 className="mt-2 font-serif text-4xl text-sapphire">{sec.title}</h2></div><Link href={sec.href} className="text-xs font-bold text-cobalt">View collection →</Link></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{sec.items.map((p: Product) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )) : latestList.length > 0 ? (
        <section className="mx-auto max-w-7xl px-6 py-14"><div className="mb-8"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-cobalt">Store showcase</p><h2 className="mt-2 font-serif text-4xl text-sapphire">Latest arrivals</h2></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{latestList.map((p: Product) => <ProductCard key={p.id} product={p} />)}</div></section>
      ) : (
        <section className="mx-auto max-w-7xl px-6 py-14"><div className="rounded-[2rem] border border-sapphire/10 bg-white p-12 text-center"><h2 className="font-serif text-3xl text-sapphire">A collection is taking shape.</h2><p className="mt-2 text-sm text-steel">Sign in as Admin to add products or upload CSV inventory.</p><Link href="/shop" className="mt-6 inline-flex rounded-full bg-sapphire px-6 py-3 text-xs font-bold text-white">Explore catalogue</Link></div></section>
      )}
    </div>
  );
}
