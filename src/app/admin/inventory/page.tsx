"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Upload, Download, Search, Edit, Trash2 } from "lucide-react";
import { Category, Product } from "@/types/database";
import { formatINR } from "@/lib/utils";
import ProductModal from "@/components/admin/ProductModal";

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [importMsg, setImportMsg] = useState("");

  const loadProducts = useCallback(async () => {
    const res = await fetch(`/api/products?all=1&q=${encodeURIComponent(q)}&page=${page}&limit=25`);
    const data = await res.json();
    setProducts(data.products || []);
    setTotal(data.total || 0);
  }, [q, page]);

  useEffect(() => {
    fetch("/api/categories").then((r) => r.json()).then((d) => setCategories(d.categories || []));
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  const handleBulkCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csv: text }),
    });
    const data = await res.json();
    setImportMsg(res.ok ? `Successfully imported/updated ${data.imported} SKUs.` : `Error: ${data.error}`);
    loadProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-purple-deep">Inventory Management ({total} SKUs)</h1>
          <p className="text-sm text-slate-500">Bulk CSV import/export, barcode mapping &amp; stock tracking</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-purple-deep bg-white px-4 py-2 text-xs font-bold text-purple-deep hover:bg-purple-soft">
            <Upload size={15} /> Bulk CSV Import
            <input type="file" accept=".csv" onChange={handleBulkCSV} className="hidden" />
          </label>
          <a href="/api/products/export" className="flex items-center gap-2 rounded-full border border-gold bg-white px-4 py-2 text-xs font-bold text-purple-deep hover:bg-gold-muted">
            <Download size={15} /> Export CSV
          </a>
          <button onClick={() => { setEditing(null); setModalOpen(true); }} className="flex items-center gap-2 rounded-full bg-purple-deep px-5 py-2 text-xs font-bold text-gold-light">
            <Plus size={15} /> Add Product
          </button>
        </div>
      </div>

      {importMsg && <div className="rounded-xl bg-purple-soft p-3 text-sm font-semibold text-purple-deep">{importMsg}</div>}

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search SKU, Barcode, or Product Name..." className="w-full rounded-xl border bg-white py-2.5 pl-10 pr-4 text-sm" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gold/20 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-ivory-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3.5">Product</th><th className="p-3.5">SKU / Barcode</th><th className="p-3.5">Category</th><th className="p-3.5">Price</th><th className="p-3.5">GST</th><th className="p-3.5">Stock</th><th className="p-3.5 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-ivory-50">
                <td className="p-3.5 font-semibold">{p.name}</td>
                <td className="p-3.5 text-xs text-slate-500">{p.sku}<br />{p.barcode}</td>
                <td className="p-3.5 text-xs">{p.category?.name || "-"}</td>
                <td className="p-3.5 font-bold text-purple-deep">{formatINR(Number(p.selling_price))}</td>
                <td className="p-3.5">{p.gst_rate}%</td>
                <td className="p-3.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.stock_quantity <= p.low_stock_threshold ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {p.stock_quantity}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button onClick={() => { setEditing(p); setModalOpen(true); }} className="mr-2 text-purple-deep"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-500"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <ProductModal product={editing} categories={categories} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); loadProducts(); }} />
      )}
    </div>
  );
}
