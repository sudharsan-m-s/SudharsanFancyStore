"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ShoppingBag, MessageCircle, CheckCircle2, AlertCircle, Minus, Plus, Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Product, ProductVariant } from "@/types/database";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { getProductWhatsAppUrl } from "@/lib/whatsapp";
import SafeImage from "@/components/store/SafeImage";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("products")
      .select("*, category:categories(*), product_variants(*)")
      .eq("slug", slug)
      .single()
      .then(({ data }) => {
        setProduct(data);
        if (data?.product_variants?.length) setSelectedVariant(data.product_variants[0]);
        setLoading(false);
      });
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-6xl p-12 text-center">Loading product details...</div>;
  if (!product) return <div className="mx-auto max-w-6xl p-12 text-center">Product not found.</div>;

  const activePrice = Number(selectedVariant?.price_override ?? product.selling_price);
  const activeStock = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;
  const activeSku = selectedVariant ? selectedVariant.sku : product.sku;
  const images = product.images?.length ? product.images : [""];
  const liked = isWishlisted(product.id);

  const handleAddToCart = () => {
    if (activeStock <= 0) return;
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id || null,
      name: product.name,
      variantName: selectedVariant?.variant_name || null,
      sku: activeSku,
      price: activePrice,
      mrp: Number(product.mrp),
      gstRate: Number(product.gst_rate),
      image: images[0] || "",
      quantity: qty,
      maxStock: activeStock,
      slug: product.slug,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-gold/25 bg-white shadow-card">
            <SafeImage src={images[activeImg]} alt={product.name} className="aspect-square w-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${activeImg === i ? "border-purple-deep" : "border-transparent"}`}>
                  <SafeImage src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">
              {product.category?.name || "Sudharsan Exclusive"} • SKU: {activeSku}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-bold text-purple-deep">{product.name}</h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-purple-deep">{formatINR(activePrice)}</span>
            {product.mrp > activePrice && <span className="text-lg text-slate-400 line-through">{formatINR(Number(product.mrp))}</span>}
            <span className="text-xs text-slate-500">(Incl. {product.gst_rate}% GST)</span>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold">
            {activeStock > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700"><CheckCircle2 size={16} /> In Stock ({activeStock} units available)</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-600"><AlertCircle size={16} /> Currently Out of Stock</span>
            )}
          </div>

          {product.product_variants && product.product_variants.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Select Variant</p>
              <div className="flex flex-wrap gap-2">
                {product.product_variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => { setSelectedVariant(v); setQty(1); }}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      selectedVariant?.id === v.id ? "border-purple-deep bg-purple-deep text-gold-light" : "border-gold/30 bg-white text-slate-800"
                    }`}
                  >
                    {v.variant_name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="leading-relaxed text-slate-600">
            {product.description || "Carefully curated retail product from Sudharsan Fancy Store."}
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-purple-deep/25 bg-white px-2 py-1">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2"><Minus size={16} /></button>
                <span className="w-10 text-center font-bold">{qty}</span>
                <button onClick={() => setQty(Math.min(activeStock || 1, qty + 1))} className="p-2"><Plus size={16} /></button>
              </div>
              <button onClick={handleAddToCart} disabled={activeStock <= 0} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-purple-deep px-6 py-3.5 text-sm font-bold text-ivory-50 shadow-md transition hover:bg-purple-royal disabled:opacity-40">
                <ShoppingBag size={18} className="text-gold-light" /> Add to Bag
              </button>
              <button onClick={() => toggleWishlist(product)} aria-label="Wishlist" className={`rounded-full border p-3.5 ${liked ? "border-purple-deep bg-purple-deep text-gold-light" : "border-gold/40 bg-white text-purple-deep"}`}>
                <Heart size={18} className={liked ? "fill-current" : ""} />
              </button>
            </div>

            <a href={getProductWhatsAppUrl(product.name, activeSku, activePrice)} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-600 bg-emerald-50 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-100">
              <MessageCircle size={18} /> Enquire / Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
