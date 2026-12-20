"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/store/ProductCard";
import { Category, Product } from "@/types/database";

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [flag, setFlag] = useState(searchParams.get("flag") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setFlag(searchParams.get("flag") || "");
    setPage(Number(searchParams.get("page") || 1));
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);
    if (flag) params.set("flag", flag);
    params.set("page", String(page));
    params.set("limit", "24");

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setProducts(d.products || []);
        setTotal(d.total || 0);
        setTotalPages(d.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [q, category, minPrice, maxPrice, sort, flag, page]);

  const clearFilters = () => {
    setQ(""); setCategory(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setFlag(""); setPage(1);
    router.push("/shop");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-gold/25 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Store Catalogue</p>
          <h1 className="font-serif text-4xl font-bold text-purple-deep">Explore All Treasures</h1>
          <p className="mt-1 text-sm text-slate-500">{total} products available across all departments</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search name, SKU, barcode..."
              className="w-64 rounded-full border border-purple-deep/20 bg-white py-2 pl-4 pr-9 text-sm outline-none focus:border-gold"
            />
            <Search size={16} className="absolute right-3 top-2.5 text-slate-400" />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-purple-deep/20 bg-white px-4 py-2 text-sm font-medium outline-none">
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        <aside className="h-fit space-y-6 rounded-2xl border border-gold/20 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-serif text-lg font-bold text-purple-deep">
              <SlidersHorizontal size={18} /> Filters
            </span>
            <button onClick={clearFilters} className="text-xs font-semibold text-purple-royal hover:underline">Reset</button>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Category</h3>
            <div className="space-y-1.5">
              <button onClick={() => { setCategory(""); setPage(1); }} className={`w-full rounded-lg px-3 py-1.5 text-left text-sm ${category === "" ? "bg-purple-deep font-semibold text-gold-light" : "hover:bg-purple-soft"}`}>
                All Categories
              </button>
              {categories.map((c) => (
                <button key={c.id} onClick={() => { setCategory(c.slug); setPage(1); }} className={`w-full rounded-lg px-3 py-1.5 text-left text-sm ${category === c.slug ? "bg-purple-deep font-semibold text-gold-light" : "hover:bg-purple-soft"}`}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Price Range (₹)</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Min" value={minPrice} onChange={(e) => { setMinPrice(e.target.value); setPage(1); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
              <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm" />
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Collections</h3>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Featured", val: "featured" },
                { label: "New", val: "new" },
                { label: "Best Sellers", val: "bestseller" },
                { label: "Special Offers", val: "offer" },
              ].map((t) => (
                <button key={t.val} onClick={() => { setFlag(flag === t.val ? "" : t.val); setPage(1); }} className={`rounded-full border px-3 py-1 text-xs font-semibold ${flag === t.val ? "border-purple-deep bg-purple-deep text-gold-light" : "border-gold/30 bg-ivory-50 text-slate-700"}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => <div key={idx} className="h-80 animate-pulse rounded-2xl bg-ivory-200" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-gold/20 bg-white p-12 text-center">
              <p className="font-serif text-2xl font-bold text-purple-deep">No products matched your filters</p>
              <button onClick={clearFilters} className="mt-5 rounded-full bg-purple-deep px-6 py-2.5 text-sm font-semibold text-white">Show All Products</button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="flex items-center gap-1 rounded-full border border-purple-deep/20 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40">
                    <ChevronLeft size={16} /> Prev
                  </button>
                  <span className="text-sm font-semibold text-purple-deep">Page {page} of {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="flex items-center gap-1 rounded-full border border-purple-deep/20 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40">
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading catalogue...</div>}>
      <ShopContent />
    </Suspense>
  );
}
