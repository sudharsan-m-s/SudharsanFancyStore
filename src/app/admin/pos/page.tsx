"use client";

import React, { useEffect, useRef, useState } from "react";
import { ScanBarcode, Printer, Trash2, Plus, Minus, CheckCircle } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { PaymentMethod, Product } from "@/types/database";

interface PosLine {
  product_id: string;
  name: string;
  sku: string;
  unit_price: number;
  gst_rate: number;
  quantity: number;
  max_stock: number;
}

interface CompletedBillItem {
  id: string;
  product_name: string;
  quantity: number;
  line_total: number;
}

interface CompletedBill {
  bill_number: string;
  created_at: string;
  customer_name: string;
  customer_phone: string | null;
  subtotal: number;
  cgst_amount: number;
  sgst_amount: number;
  discount_amount: number;
  total_amount: number;
  pos_bill_items?: CompletedBillItem[];
}

export default function PosBillingPage() {
  const [barcodeInput, setBarcodeInput] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [cart, setCart] = useState<PosLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [discount, setDiscount] = useState(0);
  const [completedBill, setCompletedBill] = useState<CompletedBill | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const scannerRef = useRef<HTMLInputElement>(null);

  useEffect(() => { scannerRef.current?.focus(); }, []);

  const addProductToBill = (p: Product) => {
    if (p.stock_quantity <= 0) { setError(`${p.name} is out of stock!`); return; }
    setError("");
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product_id === p.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx].quantity = Math.min(p.stock_quantity, next[idx].quantity + 1);
        return next;
      }
      return [...prev, { product_id: p.id, name: p.name, sku: p.sku, unit_price: Number(p.selling_price), gst_rate: Number(p.gst_rate), quantity: 1, max_stock: p.stock_quantity }];
    });
  };

  const handleBarcodeScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    const res = await fetch(`/api/products?barcode=${encodeURIComponent(barcodeInput.trim())}`);
    const data = await res.json();
    if (data.products?.length === 1) {
      addProductToBill(data.products[0]);
      setBarcodeInput("");
      setSearchResults([]);
    } else {
      const searchRes = await fetch(`/api/products?q=${encodeURIComponent(barcodeInput.trim())}&limit=8`);
      const sData = await searchRes.json();
      setSearchResults(sData.products || []);
    }
  };

  const grossTotal = cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const totalGst = cart.reduce((s, i) => { const line = i.unit_price * i.quantity; return s + (line - line / (1 + i.gst_rate / 100)); }, 0);
  const netPayable = Math.max(0, grossTotal - discount);

  const handleGenerateBill = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setError("");
    const res = await fetch("/api/pos/bill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: customerName || "Walk-in Customer",
        customer_phone: customerPhone,
        payment_method: paymentMethod,
        discount_amount: discount,
        items: cart.map((c) => ({ product_id: c.product_id, quantity: c.quantity })),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Billing failed"); return; }
    setCompletedBill(data.bill);
    setCart([]); setDiscount(0); setCustomerName(""); setCustomerPhone("");
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-serif text-3xl font-bold text-purple-deep">POS Billing Counter</h1>
        <p className="text-sm text-slate-500">Scan barcode or search SKU — deducts live shared inventory &amp; computes CGST/SGST</p>
      </div>

      {error && <div className="no-print rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</div>}

      {completedBill && (
        <div className="rounded-2xl border-2 border-purple-deep bg-white p-6 shadow-card">
          <div className="no-print mb-4 flex items-center justify-between border-b pb-3">
            <span className="flex items-center gap-2 font-bold text-emerald-700"><CheckCircle size={18} /> Bill Generated: {completedBill.bill_number}</span>
            <div className="flex gap-2">
              <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-lg bg-purple-deep px-4 py-2 text-xs font-semibold text-white"><Printer size={15} /> Print GST Invoice</button>
              <button onClick={() => setCompletedBill(null)} className="rounded-lg border px-4 py-2 text-xs font-semibold">New Bill</button>
            </div>
          </div>
          <div className="mx-auto max-w-md space-y-3 font-mono text-xs">
            <div className="text-center">
              <p className="text-base font-bold">SUDHARSAN FANCY STORE</p>
              <p>42 Bazaar Street, Heritage Market, TN</p>
              <p>GSTIN: 33AABCU9603R1ZM</p>
              <p className="mt-1 border-y border-dashed py-1">BILL: {completedBill.bill_number} | {new Date(completedBill.created_at).toLocaleString("en-IN")}</p>
            </div>
            <p>Customer: {completedBill.customer_name} {completedBill.customer_phone}</p>
            <table className="w-full">
              <thead className="border-b border-dashed"><tr><th className="text-left">Item</th><th className="text-right">Qty</th><th className="text-right">Amt</th></tr></thead>
              <tbody>
                {completedBill.pos_bill_items?.map((item) => (
                  <tr key={item.id}><td>{item.product_name}</td><td className="text-right">{item.quantity}</td><td className="text-right">{Number(item.line_total).toFixed(2)}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1 border-t border-dashed pt-2">
              <div className="flex justify-between"><span>Taxable Value:</span><span>{formatINR(completedBill.subtotal)}</span></div>
              <div className="flex justify-between"><span>CGST:</span><span>{formatINR(completedBill.cgst_amount)}</span></div>
              <div className="flex justify-between"><span>SGST:</span><span>{formatINR(completedBill.sgst_amount)}</span></div>
              {Number(completedBill.discount_amount) > 0 && <div className="flex justify-between"><span>Discount:</span><span>-{formatINR(completedBill.discount_amount)}</span></div>}
              <div className="flex justify-between border-t border-dashed pt-1 text-sm font-bold"><span>NET PAYABLE:</span><span>{formatINR(completedBill.total_amount)}</span></div>
            </div>
          </div>
        </div>
      )}

      <div className="no-print grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <form onSubmit={handleBarcodeScan} className="flex gap-2">
            <div className="relative flex-1">
              <ScanBarcode className="absolute left-3.5 top-3 text-purple-deep" size={18} />
              <input ref={scannerRef} value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} placeholder="Scan Barcode or type Product Name / SKU & press Enter..." className="w-full rounded-xl border-2 border-purple-deep/25 bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-purple-deep" />
            </div>
            <button type="submit" className="rounded-xl bg-purple-deep px-5 text-sm font-semibold text-gold-light">Add</button>
          </form>

          {searchResults.length > 0 && (
            <div className="grid gap-2 rounded-xl border border-gold/30 bg-white p-3 sm:grid-cols-2">
              {searchResults.map((p) => (
                <button key={p.id} onClick={() => { addProductToBill(p); setSearchResults([]); setBarcodeInput(""); }} className="flex items-center justify-between rounded-lg border p-2.5 text-left hover:bg-purple-soft">
                  <div><p className="text-sm font-semibold">{p.name}</p><p className="text-xs text-slate-500">SKU: {p.sku} • Stock: {p.stock_quantity}</p></div>
                  <span className="font-bold text-purple-deep">{formatINR(Number(p.selling_price))}</span>
                </button>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-gold/25 bg-white p-4 shadow-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr><th className="py-2">Product</th><th className="py-2">Rate</th><th className="py-2">GST%</th><th className="py-2">Qty</th><th className="py-2 text-right">Total</th><th></th></tr>
              </thead>
              <tbody className="divide-y">
                {cart.length === 0 ? (
                  <tr><td colSpan={6} className="py-10 text-center text-slate-400">Scan a barcode to begin billing</td></tr>
                ) : (
                  cart.map((item) => (
                    <tr key={item.product_id}>
                      <td className="py-3 font-semibold">{item.name}<p className="text-xs text-slate-400">{item.sku}</p></td>
                      <td className="py-3">{formatINR(item.unit_price)}</td>
                      <td className="py-3">{item.gst_rate}%</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setCart((prev) => prev.map((x) => x.product_id === item.product_id ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x))} className="rounded border p-1"><Minus size={12} /></button>
                          <span className="w-7 text-center font-bold">{item.quantity}</span>
                          <button onClick={() => setCart((prev) => prev.map((x) => x.product_id === item.product_id ? { ...x, quantity: Math.min(x.max_stock, x.quantity + 1) } : x))} className="rounded border p-1"><Plus size={12} /></button>
                        </div>
                      </td>
                      <td className="py-3 text-right font-bold">{formatINR(item.unit_price * item.quantity)}</td>
                      <td className="py-3 text-right"><button onClick={() => setCart((prev) => prev.filter((x) => x.product_id !== item.product_id))} className="text-red-500"><Trash2 size={15} /></button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="h-fit space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Bill Summary</h3>
          <input placeholder="Customer Name (Walk-in)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <input placeholder="Customer Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full rounded-xl border px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-500">Payment Mode</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm">
                <option value="cash">Cash</option><option value="upi">UPI / QR</option><option value="card">Card</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Discount (₹)</label>
              <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="mt-1 w-full rounded-xl border px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between"><span>Gross Total:</span><span>{formatINR(grossTotal)}</span></div>
            <div className="flex justify-between text-slate-500"><span>CGST + SGST (Incl.):</span><span>{formatINR(totalGst)}</span></div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold text-purple-deep"><span>Net Payable:</span><span>{formatINR(netPayable)}</span></div>
          </div>
          <button onClick={handleGenerateBill} disabled={loading || cart.length === 0} className="w-full rounded-full bg-purple-deep py-3.5 text-sm font-bold text-gold-light hover:bg-purple-royal disabled:opacity-40">
            {loading ? "Processing Bill..." : "Complete & Print GST Bill"}
          </button>
        </div>
      </div>
    </div>
  );
}
