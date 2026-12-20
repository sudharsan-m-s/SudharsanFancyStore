"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, MessageCircle, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";
import { getCartWhatsAppOrderUrl } from "@/lib/whatsapp";
import SafeImage from "./SafeImage";

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeItem, subtotal } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-purple-plum/45 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-ivory-50 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold/25 bg-purple-deep px-5 py-4 text-ivory-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-gold-light" size={20} />
            <h2 className="font-serif text-xl font-semibold">Your Shopping Bag</h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="rounded-full p-1 hover:bg-white/10"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-full bg-purple-soft p-5 text-purple-deep"><ShoppingBag size={32} /></div>
              <p className="font-serif text-xl font-semibold text-purple-deep">Your bag is empty</p>
              <p className="mt-1 text-sm text-slate-500">Explore our curated fancy, beauty &amp; antique treasures.</p>
              <Link href="/shop" onClick={() => setIsOpen(false)} className="mt-5 rounded-full bg-purple-deep px-6 py-2.5 text-sm font-semibold text-ivory-50">
                Browse Catalogue
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variantId || "base"}`} className="flex gap-3 rounded-xl border border-gold/20 bg-white p-3 shadow-sm">
                  <SafeImage src={item.image} alt={item.name} className="h-20 w-20 rounded-lg bg-ivory-200 object-cover" />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-2">
                      <div>
                        <h4 className="line-clamp-1 text-sm font-semibold text-slate-900">{item.name}</h4>
                        {item.variantName && <p className="text-xs text-purple-royal">{item.variantName}</p>}
                        <p className="text-xs text-slate-400">SKU: {item.sku}</p>
                      </div>
                      <button onClick={() => removeItem(item.productId, item.variantId)} className="text-slate-400 hover:text-red-600"><Trash2 size={15} /></button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-slate-200">
                        <button onClick={() => updateQty(item.productId, item.variantId, item.quantity - 1)} className="p-1.5 hover:text-purple-deep"><Minus size={13} /></button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.productId, item.variantId, item.quantity + 1)} className="p-1.5 hover:text-purple-deep"><Plus size={13} /></button>
                      </div>
                      <span className="text-sm font-bold text-purple-deep">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-gold/25 bg-white p-5">
            <div className="flex items-center justify-between text-base font-bold text-slate-900">
              <span>Subtotal (Incl. GST)</span>
              <span className="text-purple-deep">{formatINR(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={() => setIsOpen(false)} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-deep py-3 text-sm font-semibold text-ivory-50 shadow-md transition hover:bg-purple-royal">
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
            <a href={getCartWhatsAppOrderUrl(items, subtotal)} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-600 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
              <MessageCircle size={16} /> Order via WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
