"use client";

import React, { useEffect, useState } from "react";
import { Order, OrderStatus, PaymentStatus } from "@/types/database";
import { formatINR } from "@/lib/utils";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const loadOrders = async () => {
    const res = await fetch("/api/orders");
    const data = await res.json();
    setOrders(data.orders || []);
  };

  useEffect(() => { loadOrders(); }, []);

  const updateOrder = async (id: string, payload: { order_status?: OrderStatus; payment_status?: PaymentStatus }) => {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-purple-deep">Online Order Management</h1>
        <p className="text-sm text-slate-500">Update fulfillment status, payment status &amp; cancel with automatic stock restoration</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-gold/20 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-ivory-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3.5">Order #</th><th className="p-3.5">Customer</th><th className="p-3.5">Type</th><th className="p-3.5">Total</th><th className="p-3.5">Payment</th><th className="p-3.5">Order Status</th></tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5 font-bold text-purple-deep">{o.order_number}</td>
                <td className="p-3.5"><p className="font-semibold">{o.customer_name}</p><p className="text-xs text-slate-500">{o.customer_phone}</p></td>
                <td className="p-3.5 text-xs uppercase">{o.fulfillment_type.replace("_", " ")}</td>
                <td className="p-3.5 font-bold">{formatINR(Number(o.total_amount))}</td>
                <td className="p-3.5">
                  <select value={o.payment_status} onChange={(e) => updateOrder(o.id, { payment_status: e.target.value as PaymentStatus })} className="rounded-lg border px-2 py-1 text-xs font-semibold">
                    <option value="pending">Pending</option><option value="paid">Paid</option><option value="refunded">Refunded</option>
                  </select>
                </td>
                <td className="p-3.5">
                  <select value={o.order_status} onChange={(e) => updateOrder(o.id, { order_status: e.target.value as OrderStatus })} className="rounded-lg border px-2 py-1 text-xs font-semibold">
                    <option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="packed">Packed</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled (Restock)</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
