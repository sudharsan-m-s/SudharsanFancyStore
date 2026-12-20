"use client";

import React, { useEffect, useState } from "react";
import { PackageSearch, Clock, CheckCircle2, Truck, XCircle } from "lucide-react";
import { Order } from "@/types/database";
import { formatINR } from "@/lib/utils";

const STATUS_STEPS = ["pending", "confirmed", "packed", "shipped", "delivered"];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders").then((r) => r.json()).then((d) => setOrders(d.orders || [])).finally(() => setLoading(false));
  }, []);

  const handleTrackGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch(`/api/orders?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`);
    const data = await res.json();
    if (!res.ok) setError(data.error || "Not found");
    else setOrders(data.orders || []);
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-serif text-4xl font-bold text-purple-deep">Orders &amp; Live Tracking</h1>
      <p className="mt-1 text-sm text-slate-600">View your order history or track a guest order using Order # and phone number.</p>

      <form onSubmit={handleTrackGuest} className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-gold/25 bg-white p-4 shadow-card">
        <input required placeholder="Order Number (e.g. SFS-250101-A1B2C)" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        <input required placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-52 rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
        <button type="submit" className="flex items-center gap-2 rounded-xl bg-purple-deep px-6 py-2.5 text-sm font-semibold text-white">
          <PackageSearch size={16} /> Track Order
        </button>
      </form>

      {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}

      <div className="mt-8 space-y-6">
        {loading ? (
          <p className="text-slate-500">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gold/20 bg-white p-10 text-center text-slate-500">
            No orders found. Sign in or enter your Order # above to track.
          </div>
        ) : (
          orders.map((order) => {
            const currentIdx = STATUS_STEPS.indexOf(order.order_status);
            return (
              <div key={order.id} className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-gold-dark">{order.order_number}</p>
                    <p className="text-xs text-slate-500">Placed on {new Date(order.created_at).toLocaleString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-purple-soft px-3 py-1 text-xs font-bold uppercase text-purple-deep">{order.order_status}</span>
                    <span className="text-lg font-bold text-purple-deep">{formatINR(Number(order.total_amount))}</span>
                  </div>
                </div>

                {order.order_status !== "cancelled" ? (
                  <div className="my-5 grid grid-cols-5 gap-2 text-center text-xs">
                    {STATUS_STEPS.map((st, idx) => (
                      <div key={st} className="flex flex-col items-center gap-1">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-full ${idx <= currentIdx ? "bg-purple-deep text-gold-light" : "bg-slate-100 text-slate-400"}`}>
                          {idx < 2 ? <Clock size={13} /> : idx < 4 ? <Truck size={13} /> : <CheckCircle2 size={13} />}
                        </div>
                        <span className={`capitalize ${idx <= currentIdx ? "font-bold text-purple-deep" : "text-slate-400"}`}>{st}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="my-4 flex items-center gap-2 text-sm font-semibold text-red-600"><XCircle size={16} /> Order Cancelled (Stock Restored)</div>
                )}

                <div className="divide-y divide-slate-100 text-sm">
                  {(order.order_items || []).map((item) => (
                    <div key={item.id} className="flex justify-between py-2">
                      <span>{item.product_name} {item.variant_name ? `(${item.variant_name})` : ""} x{item.quantity}</span>
                      <span className="font-semibold">{formatINR(Number(item.line_total))}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
