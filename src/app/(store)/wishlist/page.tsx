"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";
import SafeImage from "@/components/store/SafeImage";

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addItem } = useCart();

  const moveToBag = (item: (typeof items)[0]) => {
    if (item.stockQuantity <= 0) return;
    addItem({
      productId: item.productId,
      variantId: null,
      name: item.name,
      sku: item.sku,
      price: item.price,
      mrp: item.mrp,
      gstRate: item.gstRate,
      image: item.image,
      quantity: 1,
      maxStock: item.stockQuantity,
      slug: item.slug,
    });
    removeFromWishlist(item.productId);
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="mb-8 border-b border-gold/25 pb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Saved Treasures</p>
        <h1 className="font-serif text-4xl font-bold text-purple-deep">My Wishlist ({items.length})</h1>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-gold/20 bg-white p-14 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-purple-soft text-purple-deep"><Heart size={26} /></div>
          <h2 className="font-serif text-2xl font-bold text-purple-deep">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-slate-500">Tap the heart icon on any product to save it for later.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-purple-deep px-7 py-3 text-sm font-semibold text-gold-light">Explore Catalogue</Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.productId} className="flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-white shadow-card">
              <Link href={`/product/${item.slug}`} className="aspect-square overflow-hidden bg-ivory-200">
                <SafeImage src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase text-gold-dark">{item.categoryName || "Sudharsan Fancy"}</p>
                  <Link href={`/product/${item.slug}`} className="mt-1 block font-serif text-lg font-semibold text-slate-900 hover:text-purple-deep">{item.name}</Link>
                  <p className="mt-1 font-bold text-purple-deep">{formatINR(item.price)}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => moveToBag(item)} disabled={item.stockQuantity <= 0} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-purple-deep py-2 text-xs font-bold text-gold-light hover:bg-purple-royal disabled:opacity-40">
                    <ShoppingBag size={14} /> {item.stockQuantity > 0 ? "Move to Bag" : "Out of Stock"}
                  </button>
                  <button onClick={() => removeFromWishlist(item.productId)} aria-label="Remove" className="rounded-full border border-slate-200 p-2 text-slate-500 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
