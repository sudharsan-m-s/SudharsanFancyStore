"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, Sparkles, Heart } from "lucide-react";
import { Product } from "@/types/database";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import SafeImage from "./SafeImage";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const liked = isWishlisted(product.id);

  const discount =
    product.mrp > product.selling_price
      ? Math.round(((product.mrp - product.selling_price) / product.mrp) * 100)
      : 0;
  const outOfStock = product.stock_quantity <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      productId: product.id,
      variantId: null,
      name: product.name,
      sku: product.sku,
      price: Number(product.selling_price),
      mrp: Number(product.mrp),
      gstRate: Number(product.gst_rate),
      image: product.images?.[0] || "",
      quantity: 1,
      maxStock: product.stock_quantity,
      slug: product.slug,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <Link href={`/product/${product.slug}`} className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-sapphire/10 bg-white transition duration-300 hover:-translate-y-1 hover:border-cobalt/30">
      <div className="relative aspect-square overflow-hidden bg-glacier">
        <SafeImage src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && <span className="rounded-full bg-sapphire px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white">{discount}% OFF</span>}
          {product.is_new_arrival && (
            <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-cobalt ring-1 ring-cobalt/15"><Sparkles size={10} /> NEW</span>
          )}
        </div>

        <button
          onClick={handleWishlist}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
            liked ? "bg-sapphire text-white" : "bg-white/85 text-slate-600 shadow-sm backdrop-blur-md hover:text-cobalt"
          }`}
        >
          <Heart size={15} className={liked ? "fill-current" : ""} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-purple-plum/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-4 py-1 text-xs font-bold uppercase tracking-wider text-purple-deep">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-cobalt">{product.category?.name || "Curated Collection"}</p>
          <h3 className="mt-1 line-clamp-2 font-sans text-sm font-semibold leading-6 text-ink group-hover:text-cobalt">{product.name}</h3>
        </div>

        <div className="mt-4 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="tabular-nums text-base font-bold text-sapphire">{formatINR(Number(product.selling_price))}</span>
              {product.mrp > product.selling_price && <span className="text-xs text-slate-400 line-through">{formatINR(Number(product.mrp))}</span>}
            </div>
            <p className="text-[11px] text-slate-500">
              {outOfStock ? "Currently unavailable" : product.stock_quantity <= product.low_stock_threshold ? `Only ${product.stock_quantity} left` : "In Stock"}
            </p>
          </div>
          <button onClick={handleQuickAdd} disabled={outOfStock} className="flex h-9 w-9 items-center justify-center rounded-full bg-glacier text-cobalt transition hover:bg-cobalt hover:text-white disabled:opacity-40" title="Add to bag">
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
}
