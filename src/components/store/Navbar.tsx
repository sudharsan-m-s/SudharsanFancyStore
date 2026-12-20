"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, User, Menu, X, ShieldCheck, Package, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const { totalItems, setIsOpen } = useCart();
  const { totalWishlist } = useWishlist();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        setSignedIn(true);
        const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        setRole(data?.role || "customer");
      }
    });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/shop?q=${encodeURIComponent(search.trim())}`);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory-50/95 backdrop-blur-md">
      <div className="bg-purple-deep px-4 py-1.5 text-center text-[11px] font-medium tracking-wider text-gold-light sm:text-xs">
        FREE STORE PICKUP AVAILABLE &nbsp;|&nbsp; CASH ON DELIVERY &nbsp;|&nbsp; WHATSAPP: +91 98765 43210
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 text-purple-deep lg:hidden" aria-label="Toggle menu">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-deep text-gold-light shadow-sm ring-1 ring-gold/40">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8">
                <path d="M12 2L15 8L22 9L17 14L18 21L12 17.5L6 21L7 14L2 9L9 8L12 2Z" />
              </svg>
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-xl font-bold leading-none tracking-wide text-purple-deep sm:text-2xl">SUDHARSAN</span>
              <span className="text-[10px] font-semibold tracking-[0.28em] text-gold-dark uppercase">Fancy Store</span>
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 lg:flex">
          <Link href="/shop" className="transition hover:text-purple-deep">Catalogue</Link>
          <Link href="/shop?category=fancy-accessories" className="transition hover:text-purple-deep">Fancy</Link>
          <Link href="/shop?category=cosmetics-beauty" className="transition hover:text-purple-deep">Cosmetics</Link>
          <Link href="/shop?category=antiques-decor" className="transition hover:text-purple-deep">Antiques</Link>
          <Link href="/shop?category=stationery-school" className="transition hover:text-purple-deep">Stationery</Link>
          <Link href="/shop?category=gifts-curios" className="transition hover:text-purple-deep">Gifts</Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search 2,000+ items..." className="w-52 rounded-full border border-purple-deep/15 bg-white py-2 pl-4 pr-9 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20" />
            <button type="submit" aria-label="Search" className="absolute right-3 top-2.5 text-purple-deep/60 hover:text-purple-deep"><Search size={16} /></button>
          </form>

          {role && ["admin", "staff"].includes(role) && (
            <Link href="/admin" className="hidden items-center gap-1.5 rounded-full border border-gold/40 bg-gold-muted px-3 py-1.5 text-xs font-semibold text-purple-deep hover:bg-gold/20 sm:flex">
              <ShieldCheck size={14} /> Admin
            </Link>
          )}

          <Link href="/wishlist" className="relative rounded-full p-2 text-slate-700 hover:bg-purple-soft hover:text-purple-deep" title="Wishlist">
            <Heart size={20} />
            {totalWishlist > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-purple-plum">{totalWishlist}</span>
            )}
          </Link>

          <Link href="/orders" className="hidden rounded-full p-2 text-slate-700 hover:bg-purple-soft hover:text-purple-deep sm:flex" title="Track Orders">
            <Package size={20} />
          </Link>

          <Link href={signedIn ? "/account" : "/login"} className="rounded-full p-2 text-slate-700 hover:bg-purple-soft hover:text-purple-deep" title={signedIn ? "My Account" : "Sign In"}>
            <User size={20} />
          </Link>

          <button onClick={() => setIsOpen(true)} className="relative flex items-center gap-2 rounded-full bg-purple-deep px-3.5 py-2 text-sm font-semibold text-ivory-50 shadow-sm transition hover:bg-purple-royal">
            <ShoppingBag size={18} className="text-gold-light" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-xs font-bold text-purple-plum">{totalItems}</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-gold/20 bg-ivory-50 px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products, SKU..." className="flex-1 rounded-lg border border-purple-deep/20 bg-white px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-purple-deep px-4 text-sm font-medium text-white">Go</button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium">
            <Link href="/shop" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">All Products</Link>
            <Link href="/shop?category=fancy-accessories" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Fancy</Link>
            <Link href="/shop?category=cosmetics-beauty" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Cosmetics</Link>
            <Link href="/shop?category=antiques-decor" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Antiques</Link>
            <Link href="/shop?category=stationery-school" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Stationery</Link>
            <Link href="/wishlist" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Wishlist ({totalWishlist})</Link>
            <Link href="/orders" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">Track Orders</Link>
            <Link href={signedIn ? "/account" : "/login"} onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-purple-soft">{signedIn ? "My Account" : "Sign In"}</Link>
            {role && ["admin", "staff"].includes(role) && (
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="col-span-2 rounded-lg bg-gold-muted p-2 font-semibold text-purple-deep">Open Admin &amp; POS Dashboard</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
