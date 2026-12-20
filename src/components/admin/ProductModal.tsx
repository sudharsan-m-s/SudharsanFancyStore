"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { Category, Product } from "@/types/database";

type ProductFlagKey = "is_featured" | "is_new_arrival" | "is_best_seller" | "is_special_offer";

const FLAGS: { key: ProductFlagKey; label: string }[] = [
  { key: "is_featured", label: "Featured" },
  { key: "is_new_arrival", label: "New Arrival" },
  { key: "is_best_seller", label: "Best Seller" },
  { key: "is_special_offer", label: "Special Offer" },
];

export default function ProductModal({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name || "",
    category_id: product?.category_id || categories[0]?.id || "",
    sku: product?.sku || "",
    barcode: product?.barcode || "",
    mrp: product?.mrp || 0,
    selling_price: product?.selling_price || 0,
    cost_price: product?.cost_price || 0,
    gst_rate: product?.gst_rate ?? 12,
    stock_quantity: product?.stock_quantity || 0,
    low_stock_threshold: product?.low_stock_threshold || 5,
    description: product?.description || "",
    imageUrl: product?.images?.[0] || "",
    is_featured: product?.is_featured || false,
    is_new_arrival: product?.is_new_arrival || false,
    is_best_seller: product?.is_best_seller || false,
    is_special_offer: product?.is_special_offer || false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = { ...form, images: form.imageUrl ? [form.imageUrl] : [] };
    const res = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setSaving(false);
    if (!res.ok) { setError(data.error || "Save failed"); return; }
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b pb-3">
          <h3 className="font-serif text-2xl font-bold text-purple-deep">{product ? "Edit Product" : "Add New Product"}</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        {error && <p className="mb-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-600">{error}</p>}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <input required placeholder="Product Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border px-3 py-2 text-sm sm:col-span-2" />
          <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="rounded-xl border px-3 py-2 text-sm">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="SKU *" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
          <input placeholder="Barcode (EAN/UPC)" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" step="0.01" placeholder="MRP (₹)" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" step="0.01" placeholder="Selling Price (₹)" value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" step="0.01" placeholder="Cost Price (₹)" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" step="0.01" placeholder="GST Rate (%)" value={form.gst_rate} onChange={(e) => setForm({ ...form, gst_rate: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-sm" />
          <input required type="number" placeholder="Stock Qty" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: Number(e.target.value) })} className="rounded-xl border px-3 py-2 text-sm" />
          <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="rounded-xl border px-3 py-2 text-sm sm:col-span-2" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-xl border p-3 text-sm sm:col-span-2" rows={2} />

          <div className="flex flex-wrap gap-4 text-xs font-semibold sm:col-span-2">
            {FLAGS.map((flag) => (
              <label key={flag.key} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={form[flag.key]}
                  onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                />
                {flag.label}
              </label>
            ))}
          </div>

          <button type="submit" disabled={saving} className="rounded-full bg-purple-deep py-3 text-sm font-bold text-gold-light sm:col-span-2">
            {saving ? "Saving..." : "Save Product"}
          </button>
        </form>
      </div>
    </div>
  );
}
