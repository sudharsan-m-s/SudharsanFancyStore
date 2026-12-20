"use client";

import React from "react";
import { formatINR } from "@/lib/utils";

export default function RevenueChart({
  data,
}: {
  data: { date: string; revenue: number; expenses: number }[];
}) {
  const maxVal = Math.max(1000, ...data.map((d) => Math.max(d.revenue, d.expenses)));

  return (
    <div className="rounded-2xl border border-gold/20 bg-white p-6 shadow-card">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-serif text-xl font-bold text-purple-deep">7-Day Revenue vs Expenses</h3>
          <p className="text-xs text-slate-500">Combined Online Orders + In-Store POS</p>
        </div>
        <div className="flex gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-purple-deep" /> Revenue</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-gold" /> Expenses</span>
        </div>
      </div>

      <div className="flex h-52 items-end justify-between gap-3 pt-4">
        {data.map((d) => {
          const revH = Math.round((d.revenue / maxVal) * 100);
          const expH = Math.round((d.expenses / maxVal) * 100);
          return (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-40 w-full items-end justify-center gap-1.5">
                <div title={`Revenue: ${formatINR(d.revenue)}`} style={{ height: `${Math.max(4, revH)}%` }} className="w-4 rounded-t-md bg-purple-deep transition-all sm:w-6" />
                <div title={`Expenses: ${formatINR(d.expenses)}`} style={{ height: `${Math.max(4, expH)}%` }} className="w-4 rounded-t-md bg-gold transition-all sm:w-6" />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{d.date}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
