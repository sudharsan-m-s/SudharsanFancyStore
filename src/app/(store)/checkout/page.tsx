"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Truck, Store, CreditCard, Banknote, Shield } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";
import { FulfillmentType, PaymentMethod } from "@/types/database";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("delivery");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [address, setAddress] = useState({ line1: "", city: "", state: "Tamil Nadu", pincode: "" });
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{ order_number: string; total_amount: number } | null>(null);

  const deliveryFee = fulfillmentType === "store_pickup" || subtotal >= 999 ? 0 : 60;
  const grandTotal = subtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          fulfillment_type: fulfillmentType,
          payment_method: paymentMethod,
          shipping_address: fulfillmentType === "delivery" ? address : { pickup: "Sudharsan Fancy Store Main Counter" },
          delivery_fee: deliveryFee,
          notes,
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order failed");
      clearCart();
      setConfirmedOrder(data.order);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Order failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle size={36} /></div>
        <h1 className="font-serif text-4xl font-bold text-purple-deep">Order Confirmed!</h1>
        <p className="mt-2 text-slate-600">Thank you for shopping with Sudharsan Fancy Store. Your inventory has been reserved.</p>
        <div className="mt-6 rounded-2xl border border-gold/30 bg-white p-6 shadow-card">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Order Reference</p>
          <p className="mt-1 text-2xl font-bold text-purple-deep">{confirmedOrder.order_number}</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Total Payable: {formatINR(confirmedOrder.total_amount)}</p>
        </div>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/orders" className="rounded-full bg-purple-deep px-6 py-3 text-sm font-semibold text-white">Track Order</Link>
          <Link href="/shop" className="rounded-full border border-purple-deep px-6 py-3 text-sm font-semibold text-purple-deep">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-purple-deep">Your shopping bag is empty</h2>
        <button onClick={() => router.push("/shop")} className="mt-5 rounded-full bg-purple-deep px-6 py-3 text-sm font-semibold text-white">Browse Catalogue</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-8 font-serif text-4xl font-bold text-purple-deep">Secure Checkout</h1>
      {error && <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</div>}
      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
            <h2 className="font-serif text-2xl font-bold text-purple-deep">1. Customer Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input required placeholder="Full Name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-purple-deep" />
              <input required placeholder="Mobile Number (WhatsApp) *" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-purple-deep" />
              <input type="email" placeholder="Email Address (Optional)" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-purple-deep sm:col-span-2" />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
            <h2 className="font-serif text-2xl font-bold text-purple-deep">2. Delivery or Store Pickup</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={() => setFulfillmentType("delivery")} className={`flex items-center gap-3 rounded-xl border p-4 text-left ${fulfillmentType === "delivery" ? "border-purple-deep bg-purple-soft" : "border-slate-200"}`}>
                <Truck className="text-purple-deep" />
                <div><p className="text-sm font-bold">Home Delivery</p><p className="text-xs text-slate-500">Free above ₹999 (else ₹60)</p></div>
              </button>
              <button type="button" onClick={() => setFulfillmentType("store_pickup")} className={`flex items-center gap-3 rounded-xl border p-4 text-left ${fulfillmentType === "store_pickup" ? "border-purple-deep bg-purple-soft" : "border-slate-200"}`}>
                <Store className="text-purple-deep" />
                <div><p className="text-sm font-bold">Store Pickup (Free)</p><p className="text-xs text-slate-500">Ready in 1 hr at Bazaar St.</p></div>
              </button>
            </div>
            {fulfillmentType === "delivery" && (
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <input required placeholder="House / Street Address *" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm sm:col-span-2" />
                <input required placeholder="City / Town *" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
                <input required placeholder="Pincode *" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
            <h2 className="font-serif text-2xl font-bold text-purple-deep">3. Payment Method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: "cod", label: "Cash on Delivery", icon: Banknote },
                { id: "upi", label: "UPI / QR Pay", icon: Shield },
                { id: "online_gateway", label: "Online Card / NetBanking", icon: CreditCard },
              ].map((m) => (
                <button key={m.id} type="button" onClick={() => setPaymentMethod(m.id as PaymentMethod)} className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-left text-sm font-semibold ${paymentMethod === m.id ? "border-purple-deep bg-purple-soft text-purple-deep" : "border-slate-200"}`}>
                  <m.icon size={18} /> {m.label}
                </button>
              ))}
            </div>
            <textarea placeholder="Order notes or gift wrapping instructions (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-slate-200 p-3 text-sm" rows={2} />
          </div>
        </div>

        <div className="h-fit space-y-4 rounded-2xl border border-gold/30 bg-white p-6 shadow-card">
          <h2 className="font-serif text-2xl font-bold text-purple-deep">Order Summary</h2>
          <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
            {items.map((i) => (
              <div key={`${i.productId}-${i.variantId || "base"}`} className="flex justify-between py-2.5 text-sm">
                <span>{i.name} <span className="text-slate-400">x{i.quantity}</span></span>
                <span className="font-semibold">{formatINR(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Items Subtotal (Incl. GST)</span><span>{formatINR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-slate-600">Delivery Fee</span><span>{deliveryFee === 0 ? "FREE" : formatINR(deliveryFee)}</span></div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold text-purple-deep"><span>Total Payable</span><span>{formatINR(grandTotal)}</span></div>
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-full bg-purple-deep py-3.5 text-sm font-bold text-ivory-50 shadow-md transition hover:bg-purple-royal disabled:opacity-50">
            {submitting ? "Validating Stock & Placing Order..." : `Confirm Order (${formatINR(grandTotal)})`}
          </button>
        </div>
      </form>
    </div>
  );
}
