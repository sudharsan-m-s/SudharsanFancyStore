"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, TrendingUp, IndianRupee, Receipt, Wallet } from "lucide-react";
import { formatINR } from "@/lib/utils";
import RevenueChart from "@/components/admin/RevenueChart";

interface AnalyticsData {
  kpis: {
    totalRevenue: number;
    todaySales: number;
    netProfit: number;
    totalCogs: number;
    totalGst: number;
    monthSales: number;
    netCashFlow: number;
    totalExpenses: number;
    lowStockCount: number;
  };
  bestSellers: { name: string; sku: string; qty: number; revenue: number }[];
  lowStockProducts: { id: string; name: string; sku: string; stock_quantity: number }[];
  dailySeries: { date: string; revenue: number; expenses: number }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics").then((r) => r.json()).then((d: AnalyticsData) => setData(d));
  }, []);

  if (!data) return <div className="p-8 text-slate-500">Loading store analytics...</div>;
  const { kpis, bestSellers, lowStockProducts, dailySeries } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-purple-deep">Store &amp; Financial Overview</h1>
          <p className="text-sm text-slate-500">Real-time unified metrics across Storefront &amp; POS Counter</p>
        </div>
        <Link href="/admin/pos" className="rounded-full bg-purple-deep px-5 py-2.5 text-sm font-semibold text-gold-light">+ Open POS Terminal</Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Revenue", val: formatINR(kpis.totalRevenue), sub: `Today: ${formatINR(kpis.todaySales)}`, icon: IndianRupee },
          { label: "Net Profit (P&L)", val: formatINR(kpis.netProfit), sub: `COGS: ${formatINR(kpis.totalCogs)}`, icon: TrendingUp },
          { label: "GST Collected", val: formatINR(kpis.totalGst), sub: `Month Sales: ${formatINR(kpis.monthSales)}`, icon: Receipt },
          { label: "Net Cash Flow", val: formatINR(kpis.netCashFlow), sub: `Expenses: ${formatINR(kpis.totalExpenses)}`, icon: Wallet },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{card.label}</span>
              <card.icon size={18} className="text-purple-deep" />
            </div>
            <p className="mt-2 text-2xl font-bold text-purple-deep">{card.val}</p>
            <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><RevenueChart data={dailySeries} /></div>
        <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-amber-800"><AlertTriangle size={18} /> Low Stock ({kpis.lowStockCount})</h3>
            <Link href="/admin/inventory" className="text-xs font-semibold text-purple-deep hover:underline">Restock →</Link>
          </div>
          <div className="max-h-56 space-y-2.5 overflow-y-auto">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-slate-500">All SKUs have healthy stock levels.</p>
            ) : (
              lowStockProducts.slice(0, 8).map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl bg-amber-50/70 px-3 py-2 text-sm">
                  <div><p className="line-clamp-1 font-semibold text-slate-900">{p.name}</p><p className="text-xs text-slate-500">SKU: {p.sku}</p></div>
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">{p.stock_quantity} left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-card">
        <h3 className="mb-4 font-serif text-xl font-bold text-purple-deep">Top Performing Products</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr><th className="py-2">Product</th><th className="py-2">SKU</th><th className="py-2">Units Sold</th><th className="py-2 text-right">Revenue</th></tr>
            </thead>
            <tbody className="divide-y">
              {bestSellers.map((item) => (
                <tr key={item.sku}>
                  <td className="py-2.5 font-semibold">{item.name}</td>
                  <td className="py-2.5 text-slate-500">{item.sku}</td>
                  <td className="py-2.5">{item.qty}</td>
                  <td className="py-2.5 text-right font-bold text-purple-deep">{formatINR(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
