"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { toCSV } from "@/lib/csv";

interface BestSellerRow {
  name: string;
  sku: string;
  qty: number;
  revenue: number;
}

interface ReportsData {
  kpis: {
    onlineRevenue: number;
    posRevenue: number;
    totalRevenue: number;
    totalGst: number;
    totalCogs: number;
    totalExpenses: number;
    netProfit: number;
    totalSupplierPayments: number;
    netCashFlow: number;
    stockValuationCost: number;
    stockValuationRetail: number;
    totalSkus: number;
  };
  bestSellers: BestSellerRow[];
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);

  useEffect(() => { fetch("/api/admin/analytics").then((r) => r.json()).then((d: ReportsData) => setData(d)); }, []);
  if (!data) return <div className="p-8">Generating financial &amp; GST reports...</div>;
  const { kpis, bestSellers } = data;

  const downloadPLReport = () => {
    const csv = toCSV(
      ["Metric", "Amount (INR)"],
      [
        ["Online Revenue", kpis.onlineRevenue],
        ["In-Store POS Revenue", kpis.posRevenue],
        ["Total Gross Revenue", kpis.totalRevenue],
        ["GST Collected (CGST + SGST)", kpis.totalGst],
        ["Cost of Goods Sold (COGS)", kpis.totalCogs],
        ["Operating Expenses", kpis.totalExpenses],
        ["Net Profit", kpis.netProfit],
        ["Supplier Payments", kpis.totalSupplierPayments],
        ["Net Cash Flow", kpis.netCashFlow],
        ["Stock Valuation (Cost)", kpis.stockValuationCost],
        ["Stock Valuation (Retail)", kpis.stockValuationRetail],
      ]
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SFS-Financial-GST-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-purple-deep">Financial, GST &amp; Stock Reports</h1>
          <p className="text-sm text-slate-500">Exportable P&amp;L statements, tax liability &amp; inventory valuation</p>
        </div>
        <button onClick={downloadPLReport} className="flex items-center gap-2 rounded-full bg-purple-deep px-5 py-2.5 text-sm font-bold text-gold-light">
          <Download size={16} /> Export P&amp;L &amp; GST CSV
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-gold/25 bg-white p-6 text-sm shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Profit &amp; Loss + GST Summary</h3>
          <div className="flex justify-between"><span>Online Sales Revenue</span><span className="font-semibold">{formatINR(kpis.onlineRevenue)}</span></div>
          <div className="flex justify-between"><span>POS Counter Sales Revenue</span><span className="font-semibold">{formatINR(kpis.posRevenue)}</span></div>
          <div className="flex justify-between border-t pt-2 font-bold"><span>Total Revenue</span><span>{formatINR(kpis.totalRevenue)}</span></div>
          <div className="flex justify-between text-slate-600"><span>Less: GST Liability (CGST/SGST)</span><span>-{formatINR(kpis.totalGst)}</span></div>
          <div className="flex justify-between text-slate-600"><span>Less: Cost of Goods Sold (COGS)</span><span>-{formatINR(kpis.totalCogs)}</span></div>
          <div className="flex justify-between text-slate-600"><span>Less: Operating Expenses</span><span>-{formatINR(kpis.totalExpenses)}</span></div>
          <div className="flex justify-between border-t pt-2 text-lg font-bold text-emerald-700"><span>Net Profit</span><span>{formatINR(kpis.netProfit)}</span></div>
        </div>

        <div className="space-y-3 rounded-2xl border border-gold/25 bg-white p-6 text-sm shadow-card">
          <h3 className="font-serif text-xl font-bold text-purple-deep">Stock Valuation &amp; Cash Flow</h3>
          <div className="flex justify-between"><span>Total Active SKUs</span><span className="font-bold">{kpis.totalSkus}</span></div>
          <div className="flex justify-between"><span>Inventory Cost Value</span><span className="font-semibold">{formatINR(kpis.stockValuationCost)}</span></div>
          <div className="flex justify-between"><span>Inventory Retail Value</span><span className="font-semibold">{formatINR(kpis.stockValuationRetail)}</span></div>
          <div className="flex justify-between"><span>Total Supplier Payouts</span><span className="font-semibold">{formatINR(kpis.totalSupplierPayments)}</span></div>
          <div className="flex justify-between border-t pt-2 text-lg font-bold text-purple-deep"><span>Net Cash Flow</span><span>{formatINR(kpis.netCashFlow)}</span></div>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-6 shadow-card">
        <h3 className="mb-3 font-serif text-xl font-bold text-purple-deep">Best-Selling Products Report</h3>
        <div className="divide-y text-sm">
          {bestSellers.map((b, i) => (
            <div key={b.sku} className="flex justify-between py-2.5">
              <span>#{i + 1} <strong>{b.name}</strong> ({b.sku})</span>
              <span>{b.qty} units — <strong>{formatINR(b.revenue)}</strong></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
